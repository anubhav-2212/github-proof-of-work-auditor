import { Annotation } from '@langchain/langgraph';
import type { ParsedJd } from '../types/jd.js';
import type { TriageRawRepo, ScoredRepo } from '../types/triage.js';
import type { RepoAuditResult } from '../types/evidence.js';
import type { VerifiedRepoAuditResult } from '../utils/citationVerifier.js';
import type { AuditReport } from '../types/report.js';

export const AuditorState = Annotation.Root({
  // Job Description inputs and parsed outputs
  jdRaw: Annotation<string>(),
  jdParsed: Annotation<ParsedJd | undefined>(),

  // Candidate identifiers
  candidateUsername: Annotation<string | undefined>(),

  // Node 2 Triage outputs
  candidateRepos: Annotation<TriageRawRepo[]>({
    reducer: (_, update) => update,
    default: () => [],
  }),
  shortlistedRepos: Annotation<ScoredRepo[]>({
    reducer: (_, update) => update,
    default: () => [],
  }),

  // Node 3 Audit outputs
  repoAudits: Annotation<RepoAuditResult[]>({
    reducer: (curr, update) => curr.concat(update),
    default: () => [],
  }),

  // Node 4 Verified Citations outputs
  verifiedRepoAudits: Annotation<VerifiedRepoAuditResult[]>({
    reducer: (curr, update) => curr.concat(update),
    default: () => [],
  }),

  // Node 5 Final Report
  finalReport: Annotation<AuditReport | undefined>(),

  // GitHub audit target parameters (for single-repo or take-home mode)
  targetOwner: Annotation<string | undefined>(),
  targetRepo: Annotation<string | undefined>(),
  targetAuthor: Annotation<string | undefined>(),
  targetPrNumber: Annotation<number | undefined>(),

  // Diagnostics and warnings
  errors: Annotation<string[]>({
    reducer: (curr, update) => curr.concat(update),
    default: () => [],
  }),
});

export type AuditorStateType = typeof AuditorState.State;
