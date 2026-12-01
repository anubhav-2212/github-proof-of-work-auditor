export type AuditStatus = 'VERIFIED' | 'PARTIAL' | 'UNVERIFIED';

export interface VerifiedCitation {
  filePath: string;
  commitSha: string;
  startLine?: number;
  endLine?: number;
  codeSnippet: string;
  explanation: string;
  permalink: string;
  isValid: boolean;
}

export interface VerifiedSkillMatrixItem {
  skillName: string;
  category: string;
  isMustHave: boolean;
  status: AuditStatus;
  confidenceScore: number;
  gapOrTradeoff: string;
  permalinks: string[];
}

export interface InterviewQuestion {
  question: string;
  targetedSkillOrGap: string;
  contextFromCandidateCode: string;
  whatGoodLooksLike: string;
}

export interface GapClosingItem {
  skillName: string;
  currentStatus: AuditStatus;
  recommendedAction: string;
  suggestedRepoOrPattern: string;
  expectedProof: string;
}

export interface EngineeringQualitySignals {
  testSuitePresence: boolean;
  commitDiscipline: string;
  architectureMaturity: string;
  productionReadiness: string;
}

export interface AuditReport {
  candidateUsername: string;
  targetRole: string;
  experienceLevelRequired: string;
  overallMatchScore: number;
  seniorityFit: 'STRONG_MATCH' | 'PARTIAL_MATCH' | 'UNDER_QUALIFIED' | 'OVER_QUALIFIED';
  executiveSummary: string;
  evidenceMatrix: VerifiedSkillMatrixItem[];
  qualitySignals: EngineeringQualitySignals;
  interviewQuestions: InterviewQuestion[];
  gapClosingChecklist: GapClosingItem[];
}

export interface ProgressEventPayload {
  step: number;
  nodeName: string;
  description: string;
  timestamp: string;
}

export const STATUS_DISPLAY: Record<
  AuditStatus,
  {
    label: string;
    shortLabel: string;
    pillClass: string;
    dotClass: string;
  }
> = {
  VERIFIED: {
    label: 'Supported',
    shortLabel: 'Supported',
    pillClass:
      'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70',
    dotClass: 'bg-emerald-600 dark:bg-emerald-400',
  },
  PARTIAL: {
    label: 'Partial evidence',
    shortLabel: 'Partial',
    pillClass:
      'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70',
    dotClass: 'bg-amber-500 dark:bg-amber-400',
  },
  UNVERIFIED: {
    label: 'Not found',
    shortLabel: 'Not found',
    pillClass:
      'bg-zinc-100 text-zinc-600 border-zinc-200 dark:bg-zinc-800/80 dark:text-zinc-400 dark:border-zinc-700',
    dotClass: 'bg-zinc-400 dark:bg-zinc-500',
  },
};

export function parseGitHubPermalink(url: string): {
  repo: string;
  sha: string;
  filePath: string;
  lineAnchor: string;
} {
  try {
    const parsed = new URL(url);
    const segments = parsed.pathname.split('/').filter(Boolean);
    // Expected: /:owner/:repo/blob/:sha/...filePath
    const repo = segments[1] || 'repository';
    const sha = segments[3] ? segments[3].slice(0, 7) : '';
    const filePath = segments.slice(4).join('/') || url;
    return {
      repo,
      sha,
      filePath,
      lineAnchor: parsed.hash || '',
    };
  } catch {
    return {
      repo: 'repository',
      sha: '',
      filePath: url,
      lineAnchor: '',
    };
  }
}
