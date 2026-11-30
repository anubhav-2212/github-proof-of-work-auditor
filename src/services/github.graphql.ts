import { graphql } from '@octokit/graphql';
import { getConfig } from '../config/env.js';
import type { TriageRawRepo } from '../types/triage.js';

export const TRIAGE_USER_REPOS_QUERY = `
  query TriageUserRepos($login: String!, $limit: Int = 20) {
    user(login: $login) {
      login
      repositories(
        first: $limit
        ownerAffiliations: [OWNER]
        isFork: false
        privacy: PUBLIC
        orderBy: { field: PUSHED_AT, direction: DESC }
      ) {
        nodes {
          name
          nameWithOwner
          description
          isFork
          pushedAt
          stargazerCount
          primaryLanguage {
            name
          }
          languages(first: 8, orderBy: { field: SIZE, direction: DESC }) {
            edges {
              size
              node {
                name
              }
            }
          }
          defaultBranchRef {
            name
            target {
              ... on Commit {
                oid
                history {
                  totalCount
                }
              }
            }
          }
        }
      }
    }
  }
`;

interface GraphQLRepoEdge {
  name: string;
  nameWithOwner: string;
  description: string | null;
  isFork: boolean;
  pushedAt: string;
  stargazerCount: number;
  primaryLanguage: { name: string } | null;
  languages: {
    edges: Array<{
      size: number;
      node: {
        name: string;
      };
    }>;
  } | null;
  defaultBranchRef: {
    name: string;
    target: {
      oid?: string;
      history?: {
        totalCount: number;
      };
    };
  } | null;
}

interface GraphQLTriageResponse {
  user: {
    login: string;
    repositories: {
      nodes: GraphQLRepoEdge[];
    };
  } | null;
}

/**
 * Fetches up to 20 public, non-fork, candidate-owned repositories in a single GraphQL query.
 */
export async function fetchUserReposGraphQL(username: string, limit = 20): Promise<TriageRawRepo[]> {
  const config = getConfig();

  const client = graphql.defaults({
    headers: {
      authorization: config.githubToken ? `bearer ${config.githubToken}` : '',
      'user-agent': 'github-proof-of-work-auditor',
    },
  });

  const response = await client<GraphQLTriageResponse>(TRIAGE_USER_REPOS_QUERY, {
    login: username,
    limit,
  });

  if (!response.user) {
    throw new Error(`GitHub user "${username}" not found or profile is not accessible.`);
  }

  const rawNodes = response.user.repositories.nodes || [];

  return rawNodes
    .filter((repo) => repo.defaultBranchRef?.target?.oid) // ignore empty repos with 0 commits
    .map((repo) => {
      const commitTarget = repo.defaultBranchRef?.target;
      const languages = (repo.languages?.edges || []).map((edge) => ({
        name: edge.node.name,
        size: edge.size,
      }));

      return {
        name: repo.name,
        nameWithOwner: repo.nameWithOwner,
        description: repo.description,
        isFork: repo.isFork,
        pushedAt: repo.pushedAt,
        stargazerCount: repo.stargazerCount || 0,
        primaryLanguage: repo.primaryLanguage,
        languages,
        defaultBranch: repo.defaultBranchRef?.name || 'main',
        latestCommitSha: commitTarget?.oid || '',
        totalCommitCount: commitTarget?.history?.totalCount || 0,
      };
    });
}
