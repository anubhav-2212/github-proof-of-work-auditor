import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';
import { getConfig } from '../config/env.js';
import { fetchRepoFileTree, fetchFileContent, fetchRecentCommits } from '../services/github.rest.js';
import { selectHighSignalFiles } from '../utils/fileFilter.js';
import { RepoAuditResultSchema, type RepoAuditResult } from '../types/evidence.js';
import type { ParsedJd } from '../types/jd.js';
import type { AuditorStateType } from '../graph/state.js';

export const AUDIT_REPO_SYSTEM_PROMPT = `You are an elite Principal Software Architect and Technical Hiring Auditor.
Your job is to objectively audit a candidate's actual source code from a GitHub repository against a set of Job Description requirements.

Strict Anti-Hallucination & Evidence Rules:
1. Ground Truth Only:
   - You MUST only evaluate the source code files and commit history provided in the prompt.
   - Do NOT invent or assume code that is not present.
   - If a skill is not demonstrated in the provided code, mark it strictly as UNVERIFIED.

2. Audit Status Criteria:
   - VERIFIED: Candidate wrote substantial, production-quality code implementing the skill (e.g. real queries, error handling, connection pools, models, middleware, or comprehensive tests).
   - PARTIAL: Candidate has a basic, shallow, or starter implementation (e.g. basic hello-world, single endpoint without error handling, or simple boilerplate).
   - UNVERIFIED: No code evidence found for this skill in the repository.

3. Code Citations:
   - For every VERIFIED or PARTIAL claim, you MUST provide an exact citation:
     - filePath: Must be the EXACT relative path of the file inspected.
     - commitSha: The commit SHA provided in the prompt.
     - codeSnippet: 3-8 lines of actual code from the file demonstrating the implementation.
     - explanation: Concise explanation of what architectural pattern or competency this proves.

4. Objective Engineering Critique:
   - In 'gapOrTradeoff', clearly explain what is missing, any design flaws (e.g. lack of error handling, missing connection pooling, lack of tests), or what they would need to build next to be fully verified.`;

/**
 * Audits a single GitHub repository against the parsed Job Description.
 */
export async function auditSingleRepo(
  owner: string,
  repo: string,
  sha: string,
  jdParsed: ParsedJd
): Promise<RepoAuditResult> {
  const config = getConfig();

  // 1. Fetch recursive file tree
  const tree = await fetchRepoFileTree(owner, repo, sha);

  // 2. Select top 4-6 highest-signal architectural files
  const highSignalFiles = selectHighSignalFiles(tree, 6);

  if (highSignalFiles.length === 0) {
    throw new Error(`No code files found in repository ${owner}/${repo}@${sha}`);
  }

  // 3. Fetch file contents in parallel
  const fileContents = await Promise.all(
    highSignalFiles.map((f) => fetchFileContent(owner, repo, f.path, sha))
  );

  const validFiles = fileContents.filter((f): f is NonNullable<typeof f> => f !== null);

  // 4. Fetch recent commits to inspect authoring discipline
  const recentCommits = await fetchRecentCommits(owner, repo, 5);

  // 5. Build prompt payload for Gemini
  const allSkills = [
    ...(jdParsed.mustHaveSkills || []).map((s) => `[MUST-HAVE] ${s.name}: ${s.description}`),
    ...(jdParsed.niceToHaveSkills || []).map((s) => `[NICE-TO-HAVE] ${s.name}: ${s.description}`),
  ].join('\n');

  const filesPayload = validFiles
    .map(
      (f) =>
        `================================================================================\nFILE: ${f.path}\n================================================================================\n${f.content.slice(0, 15000)}` // Cap individual file length to prevent context rot
    )
    .join('\n\n');

  const commitsPayload = recentCommits.length > 0
    ? recentCommits.map((c) => `- [${c.sha.slice(0, 7)}] ${c.message} (by ${c.author})`).join('\n')
    : 'No recent commit log available.';

  const userPrompt = `REPOSITORY: ${owner}/${repo} (Commit: ${sha})

TARGET JOB DESCRIPTION REQUIREMENTS:
${allSkills}

RECENT COMMITS:
${commitsPayload}

SOURCE CODE FILES TO AUDIT (${validFiles.length} files):
${filesPayload}

Please perform a rigorous, evidence-backed proof-of-work code audit of this repository against the JD requirements.`;

  // 6. Invoke Gemini with structured output
  const model = new ChatGoogleGenerativeAI({
    model: config.geminiModel,
    apiKey: config.geminiApiKey,
    temperature: 0.1,
  });

  const structuredModel = model.withStructuredOutput(RepoAuditResultSchema);

  const response = await structuredModel.invoke([
    new SystemMessage(AUDIT_REPO_SYSTEM_PROMPT),
    new HumanMessage(userPrompt),
  ]);

  return response as RepoAuditResult;
}

/**
 * LangGraph node for audit_repo.
 * Audits the top shortlisted repositories from state.shortlistedRepos.
 */
export async function auditRepoNode(
  state: AuditorStateType
): Promise<Partial<AuditorStateType>> {
  if (!state.jdParsed) {
    throw new Error('Cannot execute auditRepoNode: state.jdParsed is missing.');
  }

  const reposToAudit = state.shortlistedRepos && state.shortlistedRepos.length > 0
    ? state.shortlistedRepos.slice(0, 2) // Audit top 2 highest scoring repos for token & latency efficiency
    : [];

  if (reposToAudit.length === 0) {
    throw new Error('Cannot execute auditRepoNode: No shortlisted repositories to audit.');
  }

  const repoAudits: RepoAuditResult[] = [];

  for (const repo of reposToAudit) {
    const [owner, name] = repo.nameWithOwner.split('/');
    if (!owner || !name) continue;

    const audit = await auditSingleRepo(owner, name, repo.latestCommitSha, state.jdParsed);
    repoAudits.push(audit);
  }

  return {
    repoAudits,
  };
}
