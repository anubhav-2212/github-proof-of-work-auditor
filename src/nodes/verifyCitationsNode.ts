import { fetchRepoFileTree, fetchFileContent } from '../services/github.rest.js';
import {
  verifyAndEnrichRepoAudit,
  type VerifiedRepoAuditResult,
} from '../utils/citationVerifier.js';
import type { RepoAuditResult } from '../types/evidence.js';
import type { AuditorStateType } from '../graph/state.js';

/**
 * Verifies all citations for a single repository audit against its real GitHub tree.
 */
export async function verifyCitationsForRepo(
  audit: RepoAuditResult
): Promise<VerifiedRepoAuditResult> {
  const [owner, repo] = audit.repoName.split('/');
  if (!owner || !repo) {
    throw new Error(`Invalid repoName format: "${audit.repoName}"`);
  }

  // 1. Fetch real ground-truth file tree at exact commit SHA
  const treeNodes = await fetchRepoFileTree(owner, repo, audit.commitSha);
  const validPathsSet = new Set<string>();

  for (const node of treeNodes) {
    if (node.path) {
      validPathsSet.add(node.path);
    }
  }

  // 2. Collect all unique cited file paths that exist in the repo
  const citedPaths = new Set<string>();
  for (const skill of audit.auditedSkills) {
    for (const citation of skill.citations || []) {
      if (validPathsSet.has(citation.filePath)) {
        citedPaths.add(citation.filePath);
      }
    }
  }

  // 3. Fetch file content for valid cited files to compute line ranges
  const fileContentsMap = new Map<string, string>();
  await Promise.all(
    Array.from(citedPaths).map(async (filePath) => {
      const fileData = await fetchFileContent(owner, repo, filePath, audit.commitSha);
      if (fileData) {
        fileContentsMap.set(filePath, fileData.content);
      }
    })
  );

  // 4. Deterministic anti-hallucination verification & permalink construction
  return verifyAndEnrichRepoAudit(audit, validPathsSet, fileContentsMap);
}

/**
 * LangGraph node for verify_citations.
 * Validates state.repoAudits and produces state.verifiedRepoAudits.
 */
export async function verifyCitationsNode(
  state: AuditorStateType
): Promise<Partial<AuditorStateType>> {
  if (!state.repoAudits || state.repoAudits.length === 0) {
    throw new Error('Cannot execute verifyCitationsNode: state.repoAudits is empty.');
  }

  const verifiedRepoAudits: VerifiedRepoAuditResult[] = [];

  for (const audit of state.repoAudits) {
    const verified = await verifyCitationsForRepo(audit);
    verifiedRepoAudits.push(verified);
  }

  return {
    verifiedRepoAudits,
  };
}
