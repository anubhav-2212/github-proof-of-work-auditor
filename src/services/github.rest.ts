import { Octokit } from '@octokit/rest';
import { getConfig } from '../config/env.js';
import type { GitHubTreeNode } from '../utils/fileFilter.js';
import { globalCache } from './cache.service.js';

let octokitInstance: Octokit | null = null;

function getOctokit(): Octokit {
  if (!octokitInstance) {
    const config = getConfig();
    octokitInstance = new Octokit({
      auth: config.githubToken,
      userAgent: 'github-proof-of-work-auditor',
    });
  }
  return octokitInstance;
}

export interface FetchedFileContent {
  path: string;
  content: string;
  size: number;
}

export interface CommitSummary {
  sha: string;
  message: string;
  date: string;
  author: string;
}

/**
 * Fetches the complete recursive file tree of a repository at a specific commit SHA.
 */
export async function fetchRepoFileTree(
  owner: string,
  repo: string,
  sha: string
): Promise<GitHubTreeNode[]> {
  const cacheKey = `tree:${owner}/${repo}@${sha}`;

  return globalCache.getOrSet(cacheKey, async () => {
    const octokit = getOctokit();

    try {
      const response = await octokit.rest.git.getTree({
        owner,
        repo,
        tree_sha: sha,
        recursive: '1',
      });

      return (response.data.tree || []) as GitHubTreeNode[];
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : String(error);
      throw new Error(`Failed to fetch git tree for ${owner}/${repo}@${sha}: ${message}`);
    }
  }, 86400); // 24-hour cache for immutable commit trees
}

/**
 * Fetches the UTF-8 text content of a single file in a repository at a specific commit SHA.
 */
export async function fetchFileContent(
  owner: string,
  repo: string,
  filePath: string,
  sha: string
): Promise<FetchedFileContent | null> {
  const cacheKey = `file:${owner}/${repo}@${sha}:${filePath}`;

  return globalCache.getOrSet(cacheKey, async () => {
    const octokit = getOctokit();

    try {
      const response = await octokit.rest.repos.getContent({
        owner,
        repo,
        path: filePath,
        ref: sha,
      });

      if ('content' in response.data && typeof response.data.content === 'string') {
        const decoded = Buffer.from(response.data.content, 'base64').toString('utf-8');
        return {
          path: filePath,
          content: decoded,
          size: response.data.size,
        };
      }

      return null;
    } catch (error: unknown) {
      return null;
    }
  }, 86400); // 24-hour cache for immutable commit file contents
}

/**
 * Fetches recent non-merge commit messages to inspect authoring discipline and incremental work.
 */
export async function fetchRecentCommits(
  owner: string,
  repo: string,
  limit = 5
): Promise<CommitSummary[]> {
  const octokit = getOctokit();

  try {
    const response = await octokit.rest.repos.listCommits({
      owner,
      repo,
      per_page: limit,
    });

    return response.data
      .filter((commit) => (commit.parents || []).length <= 1) // exclude merge commits
      .map((commit) => ({
        sha: commit.sha,
        message: commit.commit.message.split('\n')[0] || '',
        date: commit.commit.author?.date || '',
        author: commit.commit.author?.name || '',
      }));
  } catch {
    return [];
  }
}
