import { z } from 'zod';

export const RepoLanguageSchema = z.object({
  name: z.string(),
  size: z.number(),
});

export const TriageRawRepoSchema = z.object({
  name: z.string(),
  nameWithOwner: z.string(),
  description: z.string().nullable().optional(),
  isFork: z.boolean(),
  pushedAt: z.string(),
  stargazerCount: z.number().default(0),
  primaryLanguage: z.object({ name: z.string() }).nullable().optional(),
  languages: z.array(RepoLanguageSchema).default([]),
  defaultBranch: z.string().default('main'),
  latestCommitSha: z.string(),
  totalCommitCount: z.number().default(0),
});

export const ScoredRepoSchema = z.object({
  name: z.string(),
  nameWithOwner: z.string(),
  description: z.string().nullable().optional(),
  score: z.number().describe('Deterministic fit score between 0 and 100'),
  scoreBreakdown: z.object({
    skillOverlapScore: z.number(),
    commitDepthScore: z.number(),
    recencyScore: z.number(),
  }),
  matchedSkills: z.array(z.string()).describe('Skills from JD matched with this repository'),
  latestCommitSha: z.string().describe('Default branch HEAD commit SHA for immutable citations'),
  defaultBranch: z.string(),
  pushedAt: z.string(),
  totalCommitCount: z.number(),
  languages: z.array(RepoLanguageSchema),
});

export type RepoLanguage = z.infer<typeof RepoLanguageSchema>;
export type TriageRawRepo = z.infer<typeof TriageRawRepoSchema>;
export type ScoredRepo = z.infer<typeof ScoredRepoSchema>;
