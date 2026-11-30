import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';
import { getConfig } from '../config/env.js';
import {
  AuditReportSchema,
  type AuditReport,
  type VerifiedSkillMatrixItem,
} from '../types/report.js';
import type { ParsedJd } from '../types/jd.js';
import type { VerifiedRepoAuditResult } from '../utils/citationVerifier.js';
import type { AuditorStateType } from '../graph/state.js';

export const SYNTHESIZE_REPORT_SYSTEM_PROMPT = `You are a Principal Engineering Director and Talent Evaluation Architect.
Your task is to synthesize verified code audit evidence across multiple GitHub repositories into a comprehensive Proof-of-Work Hiring and Self-Audit Report.

Your report serves two primary stakeholders:
1. Hiring Managers & Recruiters (Recruiter Mode):
   - Need an accurate Overall Match Score (0-100) reflecting demonstrated code competencies.
   - Require 3 tailored, non-generic technical interview questions grounded in the candidate's ACTUAL code trade-offs or critical gaps. Never ask generic trivia (e.g. "What is Redis?"). Always ask about design choices (e.g. "In KnowledgeGPT you implemented a BullMQ worker with Redis. How would you handle consumer crash recovery and message deduplication at high event rates?").

2. Developers & Job Seekers (Candidate Mode):
   - Require an actionable Gap-Closing Checklist showing exactly what projects, tests, or architectural patterns they need to build in their GitHub portfolio to turn UNVERIFIED skills into VERIFIED.

Strict Rules:
- Base all matrix statuses on the verified evidence provided.
- If a skill has valid permalinks from the verified audits, attach those permalinks.
- Be constructively critical: acknowledge working code while highlighting missing enterprise patterns (e.g. absence of unit tests, lack of database transactions, monolithic structure).`;

/**
 * Aggregates all verified evidence and synthesizes the final Audit Report using Gemini.
 */
export async function synthesizeAuditReport(
  candidateUsername: string,
  jdParsed: ParsedJd,
  verifiedRepoAudits: VerifiedRepoAuditResult[]
): Promise<AuditReport> {
  const config = getConfig();

  // 1. Map all JD skills and merge verified evidence from across repos
  const skillEvidenceMap = new Map<string, {
    status: 'VERIFIED' | 'PARTIAL' | 'UNVERIFIED';
    confidence: number;
    permalinks: string[];
    gapOrTradeoff: string;
    category: string;
    isMustHave: boolean;
  }>();

  // Initialize with all Must-Have skills
  for (const skill of jdParsed.mustHaveSkills || []) {
    skillEvidenceMap.set(skill.name, {
      status: 'UNVERIFIED',
      confidence: 0,
      permalinks: [],
      gapOrTradeoff: `No verified code evidence found across candidate repositories. Required: ${skill.description}`,
      category: skill.category,
      isMustHave: true,
    });
  }

  // Initialize with all Nice-to-Have skills
  for (const skill of jdParsed.niceToHaveSkills || []) {
    skillEvidenceMap.set(skill.name, {
      status: 'UNVERIFIED',
      confidence: 0,
      permalinks: [],
      gapOrTradeoff: `No verified code evidence found. Preferred: ${skill.description}`,
      category: skill.category,
      isMustHave: false,
    });
  }

  // Aggregate verified findings from all audited repos
  for (const repoAudit of verifiedRepoAudits) {
    for (const auditedSkill of repoAudit.auditedSkills) {
      const existing = skillEvidenceMap.get(auditedSkill.skillName);
      if (!existing) continue;

      const permalinks = (auditedSkill.citations || [])
        .map((c) => c.permalink)
        .filter((p): p is string => Boolean(p));

      // Upgrade status if this repo showed better proof
      if (
        (auditedSkill.status === 'VERIFIED') ||
        (auditedSkill.status === 'PARTIAL' && existing.status === 'UNVERIFIED')
      ) {
        skillEvidenceMap.set(auditedSkill.skillName, {
          ...existing,
          status: auditedSkill.status,
          confidence: Math.max(existing.confidence, auditedSkill.confidenceScore),
          permalinks: [...existing.permalinks, ...permalinks],
          gapOrTradeoff: auditedSkill.gapOrTradeoff,
        });
      }
    }
  }

  const aggregatedSkillsList = Array.from(skillEvidenceMap.entries()).map(([name, data]) => ({
    name,
    category: data.category,
    isMustHave: data.isMustHave,
    status: data.status,
    confidence: data.confidence,
    permalinks: data.permalinks,
    gapOrTradeoff: data.gapOrTradeoff,
  }));

  // 2. Build synthesis prompt payload
  const promptPayload = `CANDIDATE: @${candidateUsername}
TARGET ROLE: ${jdParsed.roleTitle} (Seniority: ${jdParsed.experienceLevel})
ROLE SUMMARY: ${jdParsed.summary}

REPOSITORIES AUDITED (${verifiedRepoAudits.length}):
${verifiedRepoAudits.map((a) => `- ${a.repoName} (Commit: ${a.commitSha.slice(0, 7)})
  Files Inspected: ${a.filesAudited.join(', ')}
  Test Suite Present: ${a.testPresence ? 'Yes' : 'No'}
  Architecture: ${a.architecturalPatternsFound.join(', ')}
  Observations: ${a.engineeringObservations}`).join('\n\n')}

VERIFIED SKILL EVIDENCE MATRIX:
${aggregatedSkillsList.map((s) => `• [${s.status}] ${s.isMustHave ? 'MUST-HAVE' : 'NICE-TO-HAVE'}: ${s.name} (${s.category})
  Confidence: ${s.confidence}%
  Permalinks: ${s.permalinks.length > 0 ? s.permalinks.join(', ') : 'None'}
  Critique: ${s.gapOrTradeoff}`).join('\n\n')}

Please synthesize the final Proof-of-Work Audit Report adhering to all structured schema fields.`;

  // 3. Call Gemini with structured output
  const model = new ChatGoogleGenerativeAI({
    model: config.geminiModel,
    apiKey: config.geminiApiKey,
    temperature: 0.1,
  });

  const structuredModel = model.withStructuredOutput(AuditReportSchema);

  const response = await structuredModel.invoke([
    new SystemMessage(SYNTHESIZE_REPORT_SYSTEM_PROMPT),
    new HumanMessage(promptPayload),
  ]);

  const report = response as AuditReport;

  // 4. Ensure verified permalinks from ground truth are strictly preserved
  const enrichedEvidenceMatrix: VerifiedSkillMatrixItem[] = report.evidenceMatrix.map((item) => {
    const groundTruth = skillEvidenceMap.get(item.skillName);
    return {
      ...item,
      permalinks: groundTruth?.permalinks || item.permalinks || [],
    };
  });

  return {
    ...report,
    candidateUsername,
    targetRole: jdParsed.roleTitle,
    experienceLevelRequired: jdParsed.experienceLevel,
    evidenceMatrix: enrichedEvidenceMatrix,
  };
}

/**
 * LangGraph node for synthesize_report.
 */
export async function synthesizeReportNode(
  state: AuditorStateType
): Promise<Partial<AuditorStateType>> {
  if (!state.jdParsed) {
    throw new Error('Cannot execute synthesizeReportNode: state.jdParsed is missing.');
  }

  const username = state.candidateUsername || state.targetOwner || 'candidate';

  if (!state.verifiedRepoAudits || state.verifiedRepoAudits.length === 0) {
    throw new Error('Cannot execute synthesizeReportNode: state.verifiedRepoAudits is empty.');
  }

  const finalReport = await synthesizeAuditReport(
    username,
    state.jdParsed,
    state.verifiedRepoAudits
  );

  return {
    finalReport,
  };
}
