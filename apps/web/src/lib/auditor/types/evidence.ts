import { z } from 'zod';

export const AuditStatusEnum = z.enum(['VERIFIED', 'PARTIAL', 'UNVERIFIED']);
export type AuditStatus = z.infer<typeof AuditStatusEnum>;

export const CodeCitationSchema = z.object({
  filePath: z.string().describe('Exact file path relative to repository root (e.g. "src/routes/api.ts")'),
  commitSha: z.string().describe('The immutable commit SHA where this code exists'),
  startLine: z.number().optional().describe('Approximate start line of relevant code snippet'),
  endLine: z.number().optional().describe('Approximate end line of relevant code snippet'),
  codeSnippet: z.string().describe('Exact code excerpt (3-8 lines) demonstrating the skill or implementation'),
  explanation: z.string().describe('Concrete explanation of how this code proves the skill'),
});

export const RequirementAuditSchema = z.object({
  skillName: z.string().describe('The exact skill name from the Job Description (e.g. "Go", "Redis", "PostgreSQL")'),
  status: AuditStatusEnum.describe('VERIFIED (strong concrete code proof), PARTIAL (shallow/starter proof), or UNVERIFIED (no code proof found)'),
  confidenceScore: z.number().min(0).max(100).describe('Confidence score between 0 and 100'),
  citations: z.array(CodeCitationSchema).describe('Code citations backing this requirement status'),
  gapOrTradeoff: z.string().describe('Specific critique, architectural trade-off, or what would be required to achieve full verification'),
});

export const RepoAuditResultSchema = z.object({
  repoName: z.string().describe('The full repository name (e.g. "owner/repo")'),
  commitSha: z.string().describe('The commit SHA audited'),
  filesAudited: z.array(z.string()).describe('List of file paths inspected for this audit'),
  auditedSkills: z.array(RequirementAuditSchema).describe('Skill-by-skill proof-of-work assessment'),
  architecturalPatternsFound: z.array(z.string()).describe('Key architectural patterns or libraries detected in code (e.g. "Redis caching layer", "Express REST router", "Jest unit suite")'),
  testPresence: z.boolean().describe('True if meaningful unit or integration tests were found in the codebase'),
  engineeringObservations: z.string().describe('Objective assessment of code structure, error handling, cleanliness, and maintainability'),
});

export type CodeCitation = z.infer<typeof CodeCitationSchema>;
export type RequirementAudit = z.infer<typeof RequirementAuditSchema>;
export type RepoAuditResult = z.infer<typeof RepoAuditResultSchema>;
