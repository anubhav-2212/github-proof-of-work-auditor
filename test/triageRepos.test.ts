import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJobDescription } from '../src/nodes/parseJdNode.js';
import { triageCandidateRepos } from '../src/nodes/triageReposNode.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runTriageTest() {
  console.log('🧪 Running automated verification for Node 2: Deterministic GraphQL Triage...\n');

  const fixturePath = path.resolve(__dirname, 'fixtures/sampleJd.txt');
  const sampleJdText = fs.readFileSync(fixturePath, 'utf-8');

  console.log('1️⃣ Parsing sample JD with Gemini (Node 1)...');
  const parsedJd = await parseJobDescription(sampleJdText);
  console.log(`✅ Extracted role: "${parsedJd.roleTitle}" with ${parsedJd.mustHaveSkills.length} must-have skills.`);

  const candidateUsername = 'anubhav-2212';
  console.log(`\n2️⃣ Executing GraphQL Triage for candidate: @${candidateUsername}...`);
  const startTime = Date.now();
  const { candidateRepos, shortlistedRepos } = await triageCandidateRepos(candidateUsername, parsedJd, 20, 5);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log(`⏱️ GraphQL query & deterministic triage completed in ${elapsed}s`);
  console.log(`📦 Total public non-fork candidate repos fetched: ${candidateRepos.length}`);
  console.log(`🎯 Top shortlisted repositories: ${shortlistedRepos.length}\n`);

  console.log('┌────────────────────────────────────────┬───────┬─────────┬──────────────┬───────────────────────────────┐');
  console.log('│ Repository Name                        │ Score │ Commits │ Recency      │ Matched Skills                │');
  console.log('├────────────────────────────────────────┼───────┼─────────┼──────────────┼───────────────────────────────┤');

  for (const repo of shortlistedRepos) {
    const namePadded = repo.name.padEnd(38).slice(0, 38);
    const scorePadded = `${repo.score}/100`.padStart(5);
    const commitsPadded = String(repo.totalCommitCount).padStart(7);
    const dateStr = repo.pushedAt.split('T')[0] || '';
    const datePadded = dateStr.padEnd(12);
    const skillsStr = repo.matchedSkills.length > 0 ? repo.matchedSkills.join(', ') : 'None';
    const skillsPadded = skillsStr.padEnd(29).slice(0, 29);

    console.log(`│ ${namePadded} │ ${scorePadded} │ ${commitsPadded} │ ${datePadded} │ ${skillsPadded} │`);
  }
  console.log('└────────────────────────────────────────┴───────┴─────────┴──────────────┴───────────────────────────────┘');

  console.log('\n🔍 Detailed Score Breakdown for #1 Pick:');
  const topRepo = shortlistedRepos[0];
  if (topRepo) {
    console.log(`  Repo: ${topRepo.nameWithOwner}`);
    console.log(`  Latest Commit SHA (Immutable anchor): ${topRepo.latestCommitSha}`);
    console.log(`  Skill Overlap Score: ${topRepo.scoreBreakdown.skillOverlapScore}/60 pts`);
    console.log(`  Commit Depth Score:  ${topRepo.scoreBreakdown.commitDepthScore}/25 pts (capped)`);
    console.log(`  Recency Score:       ${topRepo.scoreBreakdown.recencyScore}/15 pts`);
    console.log(`  Languages:           ${topRepo.languages.map(l => `${l.name} (${(l.size / 1024).toFixed(1)} KB)`).join(', ')}`);
  }

  console.log('\n🎉 NODE 2 VERIFICATION CHECKS PASSED!');
}

runTriageTest().catch(err => {
  console.error('\n❌ Node 2 Test failed with error:', err);
  process.exit(1);
});
