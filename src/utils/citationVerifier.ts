import type { RepoAuditResult, RequirementAudit, CodeCitation } from '../types/evidence.js';

export interface VerifiedCitation extends CodeCitation {
  permalink: string;
  isValid: boolean;
  rejectionReason?: string;
}

export interface VerifiedRequirementAudit extends Omit<RequirementAudit, 'citations'> {
  citations: VerifiedCitation[];
  originalStatus: RequirementAudit['status'];
  wasDowngraded: boolean;
}

export interface VerifiedRepoAuditResult extends Omit<RepoAuditResult, 'auditedSkills'> {
  auditedSkills: VerifiedRequirementAudit[];
  totalCitationsChecked: number;
  validCitationsCount: number;
  invalidCitationsStripped: number;
}

/**
 * Finds the starting line number (1-indexed) of a snippet inside the full file content.
 */
export function findSnippetLineRange(
  fileContent: string | undefined,
  snippet: string
): { startLine?: number; endLine?: number } {
  if (!fileContent || !snippet) return {};

  const cleanSnippet = snippet.trim();
  const fileLines = fileContent.split('\n');

  // Try exact match first
  const snippetFirstLine = cleanSnippet.split('\n')[0]?.trim();
  if (!snippetFirstLine) return {};

  for (let i = 0; i < fileLines.length; i++) {
    const line = fileLines[i]?.trim();
    if (line && line.includes(snippetFirstLine)) {
      const snippetLineCount = cleanSnippet.split('\n').length;
      return {
        startLine: i + 1,
        endLine: Math.min(fileLines.length, i + snippetLineCount),
      };
    }
  }

  return {};
}

/**
 * Deterministically validates every citation against the real GitHub file tree.
 * Strips invalid citations and automatically downgrades unbacked claims to UNVERIFIED.
 */
export function verifyAndEnrichRepoAudit(
  audit: RepoAuditResult,
  validFilePaths: Set<string>,
  fileContentsMap?: Map<string, string>
): VerifiedRepoAuditResult {
  const [owner, repo] = audit.repoName.split('/');
  const commitSha = audit.commitSha;

  let totalChecked = 0;
  let validCount = 0;
  let invalidCount = 0;

  const verifiedSkills: VerifiedRequirementAudit[] = audit.auditedSkills.map((req) => {
    const verifiedCitations: VerifiedCitation[] = [];

    for (const citation of req.citations || []) {
      totalChecked++;

      // 1. Path existence check against ground-truth GitHub tree
      const pathExists = validFilePaths.has(citation.filePath);

      if (!pathExists) {
        invalidCount++;
        // Citation references a hallucinated or non-existent file
        continue;
      }

      // 2. Resolve line numbers if possible
      const content = fileContentsMap?.get(citation.filePath);
      const lines = findSnippetLineRange(content, citation.codeSnippet);
      const startLine = citation.startLine || lines.startLine;
      const endLine = citation.endLine || lines.endLine;

      // 3. Construct immutable permalink (#Lstart-Lend)
      let lineAnchor = '';
      if (startLine && endLine && endLine > startLine) {
        lineAnchor = `#L${startLine}-L${endLine}`;
      } else if (startLine) {
        lineAnchor = `#L${startLine}`;
      }

      const permalink = `https://github.com/${owner}/${repo}/blob/${commitSha}/${citation.filePath}${lineAnchor}`;

      validCount++;
      verifiedCitations.push({
        ...citation,
        startLine,
        endLine,
        permalink,
        isValid: true,
      });
    }

    // 4. Anti-Hallucination Downgrade Rule:
    // If requirement was VERIFIED or PARTIAL, but zero valid citations exist in the actual repo,
    // downgrade to UNVERIFIED!
    const originalStatus = req.status;
    let finalStatus = req.status;
    let wasDowngraded = false;
    let gapOrTradeoff = req.gapOrTradeoff;

    if (
      (originalStatus === 'VERIFIED' || originalStatus === 'PARTIAL') &&
      verifiedCitations.length === 0
    ) {
      finalStatus = 'UNVERIFIED';
      wasDowngraded = true;
      gapOrTradeoff = `[ANTI-HALLUCINATION GATE]: Claimed ${originalStatus} but cited non-existent or invalid file paths. Automatically downgraded to UNVERIFIED. ${gapOrTradeoff}`;
    }

    return {
      ...req,
      status: finalStatus,
      originalStatus,
      wasDowngraded,
      gapOrTradeoff,
      citations: verifiedCitations,
    };
  });

  return {
    ...audit,
    auditedSkills: verifiedSkills,
    totalCitationsChecked: totalChecked,
    validCitationsCount: validCount,
    invalidCitationsStripped: invalidCount,
  };
}
