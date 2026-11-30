import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJobDescription } from '../src/nodes/parseJdNode.js';
import { triageCandidateRepos } from '../src/nodes/triageReposNode.js';
import { auditSingleRepo } from '../src/nodes/auditRepoNode.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runAuditTest() {
  console.log('🧪 Running automated verification for Node 3: Agentic Code & Proof-of-Work Auditor...\n');

  // 1. Parse JD
  const fixturePath = path.resolve(__dirname, 'fixtures/sampleJd.txt');
  const sampleJdText = fs.readFileSync(fixturePath, 'utf-8');
  console.log('1️⃣ Parsing Job Description with Gemini...');
  const parsedJd = await parseJobDescription(sampleJdText);
  console.log(`✅ Extracted role: "${parsedJd.roleTitle}" with ${parsedJd.mustHaveSkills.length} must-have skills.`);

  // 2. Triage candidate repos
  const candidateUsername = 'anubhav-2212';
  console.log(`\n2️⃣ Triaging repositories for @${candidateUsername}...`);
  const { shortlistedRepos } = await triageCandidateRepos(candidateUsername, parsedJd, 20, 1);
  const targetRepo = shortlistedRepos[0];

  if (!targetRepo) {
    throw new Error('No candidate repository shortlisted to audit.');
  }

  const [owner, name] = targetRepo.nameWithOwner.split('/');
  console.log(`🎯 Shortlisted target repo for audit: ${targetRepo.nameWithOwner}`);
  console.log(`📌 Immutable Anchor Commit SHA: ${targetRepo.latestCommitSha}`);

  // 3. Execute Node 3: Deep architectural audit
  console.log('\n3️⃣ Executing Node 3: Fetching tree, filtering noise, reading high-signal files, and auditing with Gemini...');
  const startTime = Date.now();
  const auditResult = await auditSingleRepo(owner!, name!, targetRepo.latestCommitSha, parsedJd);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);

  console.log(`⏱️ Code audit completed in ${elapsed}s!\n`);

  console.log('================================================================================');
  console.log(`📁 REPO AUDITED: ${auditResult.repoName} (SHA: ${auditResult.commitSha.slice(0, 7)})`);
  console.log(`📄 HIGH-SIGNAL FILES INSPECTED (${auditResult.filesAudited.length}):`);
  for (const f of auditResult.filesAudited) {
    console.log(`   • ${f}`);
  }
  console.log(`🧪 TEST SUITE DETECTED: ${auditResult.testPresence ? '✅ YES' : '❌ NONE FOUND'}`);
  console.log(`🏛️ ARCHITECTURAL PATTERNS: ${auditResult.architecturalPatternsFound.join(', ') || 'None'}`);
  console.log('================================================================================\n');

  console.log('📊 REQUIREMENT EVIDENCE ASSESSMENT:');
  for (const req of auditResult.auditedSkills) {
    const statusBadge =
      req.status === 'VERIFIED'
        ? '🟢 VERIFIED'
        : req.status === 'PARTIAL'
        ? '🟡 PARTIAL'
        : '⚪ UNVERIFIED';

    console.log(`\n▶ [${statusBadge}] ${req.skillName} (Confidence: ${req.confidenceScore}%)`);
    console.log(`  Gap / Architectural Critique: ${req.gapOrTradeoff}`);

    if (req.citations && req.citations.length > 0) {
      console.log('  Citations:');
      for (const cit of req.citations) {
        console.log(`    🔗 File: ${cit.filePath} (SHA: ${cit.commitSha.slice(0, 7)})`);
        console.log(`       Proof: ${cit.explanation}`);
        if (cit.codeSnippet) {
          console.log(`       Snippet:\n         ${cit.codeSnippet.split('\n').join('\n         ')}`);
        }
      }
    }
  }

  console.log('\n💡 ENGINEERING OBSERVATIONS & SUMMARY:');
  console.log(auditResult.engineeringObservations);

  console.log('\n🎉 ALL NODE 3 VERIFICATION CHECKS PASSED!');
}

runAuditTest().catch((err) => {
  console.error('\n❌ Node 3 Test failed with error:', err);
  process.exit(1);
});
