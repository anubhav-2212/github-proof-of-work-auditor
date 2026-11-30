import { fetchUserReposGraphQL } from '../services/github.graphql.js';
import { scoreAndRankRepos } from '../utils/triageScorer.js';
import type { AuditorStateType } from '../graph/state.js';
import type { TriageRawRepo, ScoredRepo } from '../types/triage.js';

export interface TriageResult {
  candidateRepos: TriageRawRepo[];
  shortlistedRepos: ScoredRepo[];
}

/**
 * Executes Node 2: Triage candidate repositories via a single GraphQL query,
 * then deterministically scores and shortlists the top 3-5 repos against the JD.
 */
export async function triageCandidateRepos(
  username: string,
  jdParsed: NonNullable<AuditorStateType['jdParsed']>,
  limit = 20,
  topN = 5
): Promise<TriageResult> {
  // 1. Single GraphQL query fetching candidate's public, non-fork, owner repos
  const candidateRepos = await fetchUserReposGraphQL(username, limit);

  if (candidateRepos.length === 0) {
    throw new Error(
      `No public, non-fork repositories with commit history found for user "${username}".`
    );
  }

  // 2. Deterministic scoring and ranking
  const shortlistedRepos = scoreAndRankRepos(candidateRepos, jdParsed, topN);

  return {
    candidateRepos,
    shortlistedRepos,
  };
}

/**
 * LangGraph node for triage_repos.
 */
export async function triageReposNode(
  state: AuditorStateType
): Promise<Partial<AuditorStateType>> {
  const username = state.candidateUsername || state.targetOwner;

  if (!username) {
    throw new Error('Cannot execute triageReposNode: state.candidateUsername (or targetOwner) is missing.');
  }

  if (!state.jdParsed) {
    throw new Error('Cannot execute triageReposNode: state.jdParsed is undefined. Run parseJdNode first.');
  }

  const { candidateRepos, shortlistedRepos } = await triageCandidateRepos(
    username,
    state.jdParsed,
    20,
    5
  );

  return {
    candidateRepos,
    shortlistedRepos,
  };
}
