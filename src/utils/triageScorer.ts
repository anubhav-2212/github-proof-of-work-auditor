import type { ParsedJd } from '../types/jd.js';
import type { TriageRawRepo, ScoredRepo } from '../types/triage.js';

/**
 * Normalizes strings for keyword matching (lowercase, removes punctuation).
 */
function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z0-9]/g, '');
}

/**
 * Deterministically scores and ranks candidate repositories against JD requirements.
 * Follows the scoring rubric:
 * - Skill / Language Overlap: up to 60 points
 * - Commit Depth (capped to prevent spam dominance): up to 25 points
 * - Recency (pushedAt): up to 15 points
 */
export function scoreAndRankRepos(repos: TriageRawRepo[], jd: ParsedJd, topN = 5): ScoredRepo[] {
  const mustHaveNames = (jd.mustHaveSkills || []).map((s) => s.name);
  const niceToHaveNames = (jd.niceToHaveSkills || []).map((s) => s.name);

  const scored: ScoredRepo[] = repos.map((repo) => {
    const matchedSkills = new Set<string>();

    // Prepare search haystack from repo name, description, and languages
    const repoText = `${repo.name} ${repo.description || ''}`.toLowerCase();
    const repoLangs = repo.languages.map((l) => l.name.toLowerCase());

    let overlapScore = 0;

    // 1. Must-Have matching (10 points each, up to 40 max)
    for (const skill of mustHaveNames) {
      const lower = skill.toLowerCase();
      const norm = normalizeWord(skill);

      const inLanguages = repoLangs.some((l) => l.includes(lower) || lower.includes(l));
      const inText = repoText.includes(lower) || (norm.length > 2 && repoText.includes(norm));

      if (inLanguages || inText) {
        matchedSkills.add(skill);
        overlapScore += 10;
      }
    }
    overlapScore = Math.min(overlapScore, 40);

    // 2. Nice-To-Have matching (5 points each, up to 20 max)
    let niceScore = 0;
    for (const skill of niceToHaveNames) {
      const lower = skill.toLowerCase();
      const norm = normalizeWord(skill);

      const inLanguages = repoLangs.some((l) => l.includes(lower) || lower.includes(l));
      const inText = repoText.includes(lower) || (norm.length > 2 && repoText.includes(norm));

      if (inLanguages || inText) {
        matchedSkills.add(skill);
        niceScore += 5;
      }
    }
    overlapScore += Math.min(niceScore, 20); // max overlap total = 60

    // 3. Commit Depth (capped at 25 points to avoid spam dominance)
    let commitScore = 0;
    const commits = repo.totalCommitCount;
    if (commits >= 50) {
      commitScore = 25;
    } else if (commits >= 15) {
      commitScore = 20;
    } else if (commits >= 5) {
      commitScore = 12;
    } else if (commits >= 2) {
      commitScore = 5;
    } else {
      commitScore = 2; // single commit repo
    }

    // 4. Recency (up to 15 points)
    let recencyScore = 2;
    const pushedDate = new Date(repo.pushedAt).getTime();
    const now = Date.now();
    const daysSincePush = Math.max(0, (now - pushedDate) / (1000 * 60 * 60 * 24));

    if (daysSincePush <= 90) {
      recencyScore = 15; // Active in last 3 months
    } else if (daysSincePush <= 180) {
      recencyScore = 12; // Active in last 6 months
    } else if (daysSincePush <= 365) {
      recencyScore = 8; // Active in last year
    } else if (daysSincePush <= 730) {
      recencyScore = 5; // Active in last 2 years
    }

    const totalScore = Math.min(100, Math.round(overlapScore + commitScore + recencyScore));

    return {
      name: repo.name,
      nameWithOwner: repo.nameWithOwner,
      description: repo.description,
      score: totalScore,
      scoreBreakdown: {
        skillOverlapScore: overlapScore,
        commitDepthScore: commitScore,
        recencyScore,
      },
      matchedSkills: Array.from(matchedSkills),
      latestCommitSha: repo.latestCommitSha,
      defaultBranch: repo.defaultBranch,
      pushedAt: repo.pushedAt,
      totalCommitCount: repo.totalCommitCount,
      languages: repo.languages,
    };
  });

  // Sort descending by score, then commit count
  scored.sort((a, b) => b.score - a.score || b.totalCommitCount - a.totalCommitCount);

  return scored.slice(0, topN);
}
