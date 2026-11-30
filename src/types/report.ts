import { z } from 'zod';
import { AuditStatusEnum } from './evidence.js';

export const InterviewQuestionSchema = z.object({
  question: z.string().describe('Targeted technical interview question grounded in the candidate’s actual code or architectural trade-off'),
  targetedSkillOrGap: z.string().describe('The skill or requirement this question is testing (e.g. "Distributed Systems - Concurrency & Backpressure")'),
  contextFromCandidateCode: z.string().describe('Reference to candidate’s actual repo implementation or missing pattern that prompted this question'),
  whatGoodLooksLike: z.string().describe('Key concepts, trade-offs, and design choices a senior engineer should mention in their answer'),
});

export const GapClosingItemSchema = z.object({
  skillName: z.string().describe('The unverified or partially verified skill from the JD'),
  currentStatus: AuditStatusEnum.describe('Current status: PARTIAL or UNVERIFIED'),
  recommendedAction: z.string().describe('Concrete coding task or feature to implement in their GitHub portfolio'),
  suggestedRepoOrPattern: z.string().describe('Which existing repo to enhance, or what architectural pattern to build from scratch'),
  expectedProof: z.string().describe('What evidence would turn this skill into VERIFIED (e.g. "Add unit tests with Jest mocking Redis failures")'),
});

export const VerifiedSkillMatrixItemSchema = z.object({
  skillName: z.string(),
  category: z.string(),
  isMustHave: z.boolean(),
  status: AuditStatusEnum,
  confidenceScore: z.number(),
  gapOrTradeoff: z.string(),
  permalinks: z.array(z.string()).describe('Clickable GitHub commit-SHA permalinks proving this skill'),
  evidenceSummary: z.string().optional(),
});

export const EngineeringQualitySignalsSchema = z.object({
  testSuitePresence: z.boolean().describe('Whether automated tests were found across audited repos'),
  commitDiscipline: z.string().describe('Assessment of commit history spread, message quality, and author ownership'),
  architectureMaturity: z.string().describe('Assessment of separation of concerns, modularity, and error handling'),
  productionReadiness: z.string().describe('Summary of production readiness vs tutorial/starter code'),
});

export const AuditReportSchema = z.object({
  candidateUsername: z.string(),
  targetRole: z.string(),
  experienceLevelRequired: z.string(),
  overallMatchScore: z.number().min(0).max(100).describe('Overall competency match score out of 100'),
  seniorityFit: z.enum(['STRONG_MATCH', 'PARTIAL_MATCH', 'UNDER_QUALIFIED', 'OVER_QUALIFIED']),
  executiveSummary: z.string().describe('A 2-3 paragraph objective proof-of-work assessment for hiring managers and the candidate'),
  evidenceMatrix: z.array(VerifiedSkillMatrixItemSchema),
  qualitySignals: EngineeringQualitySignalsSchema,
  interviewQuestions: z.array(InterviewQuestionSchema).describe('3 specific, non-generic interview questions (Recruiter / EM Mode)'),
  gapClosingChecklist: z.array(GapClosingItemSchema).describe('Actionable checklist to turn Unverified skills into Verified (Candidate Mode)'),
});

export type InterviewQuestion = z.infer<typeof InterviewQuestionSchema>;
export type GapClosingItem = z.infer<typeof GapClosingItemSchema>;
export type VerifiedSkillMatrixItem = z.infer<typeof VerifiedSkillMatrixItemSchema>;
export type EngineeringQualitySignals = z.infer<typeof EngineeringQualitySignalsSchema>;
export type AuditReport = z.infer<typeof AuditReportSchema>;
