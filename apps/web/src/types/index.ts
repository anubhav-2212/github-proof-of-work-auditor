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
