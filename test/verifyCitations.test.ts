import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJobDescription } from '../src/nodes/parseJdNode.js';
import { triageCandidateRepos } from '../src/nodes/triageReposNode.js';
import { auditSingleRepo } from '../src/nodes/auditRepoNode.js';
import { verifyCitationsForRepo } from '../src/nodes/verifyCitationsNode.js';
import type { RepoAuditResult } from '../src/types/evidence.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runVerificationTest() {
  console.log('🧪 Running automated verification for Node 4: Deterministic Anti-Hallucination Gate & Permalinks...\n');

  // 1. Parse JD
  const fixturePath = path.resolve(__dirname, 'fixtures/sampleJd.txt');
  const sampleJdText = fs.readFileSync(fixturePath, 'utf-8');
  console.log('1️⃣ Parsing Job Description...');
  const parsedJd = await parseJobDescription(sampleJdText);

  // 2. Triage candidate
  const candidateUsername = 'anubhav-2212';
  console.log(`2️⃣ Triaging repositories for @${candidateUsername}...`);
  const { shortlistedRepos } = await triageCandidateRepos(candidateUsername, parsedJd, 20, 1);
  const targetRepo = shortlistedRepos[0]!;

  const [owner, name] = targetRepo.nameWithOwner.split('/');

  // 3. Node 3 Audit
  console.log(`3️⃣ Auditing repository ${targetRepo.nameWithOwner}@${targetRepo.latestCommitSha.slice(0, 7)}...`);
  const rawAudit = await auditSingleRepo(owner!, name!, targetRepo.latestCommitSha, parsedJd);

  // 4. Test Anti-Hallucination Defense: Inject a synthetic fake citation
  console.log('\n🛡️ Simulating LLM Hallucination Attack: Injecting a fake citation into raw audit...');
  const auditWithHallucination: RepoAuditResult = {
    ...rawAudit,
    auditedSkills: [
      ...rawAudit.auditedSkills,
      {
        skillName: 'Apache Kafka',
        status: 'VERIFIED',
        confidenceScore: 95,
        gapOrTradeoff: 'None',
        citations: [
          {
            filePath: 'server/src/streaming/hallucinated-kafka-consumer.go', // Does NOT exist
            commitSha: targetRepo.latestCommitSha,
            codeSnippet: 'package main\nimport "github.com/segmentio/kafka-go"\n// Fake code',
            explanation: 'Demonstrates distributed Kafka event streaming consumption',
          },
        ],
      },
    ],
  };

  // 5. Execute Node 4
  console.log('4️⃣ Executing Node 4: Validating all citations against real GitHub file tree...');
  const verifiedAudit = await verifyCitationsForRepo(auditWithHallucination);

  console.log(`\n📊 Anti-Hallucination Gate Statistics:`);
  console.log(`   • Total Citations Checked:    ${verifiedAudit.totalCitationsChecked}`);
  console.log(`   • Valid Citations Confirmed:  ${verifiedAudit.validCitationsCount}`);
  console.log(`   • Fake/Invalid Stripped:      ${verifiedAudit.invalidCitationsStripped}`);

  // 6. Verify that the fake hallucination was stripped and downgraded
  const kafkaSkill = verifiedAudit.auditedSkills.find((s) => s.skillName === 'Apache Kafka');
  if (kafkaSkill?.status === 'UNVERIFIED' && kafkaSkill.wasDowngraded) {
    console.log(`\n✅ ANTI-HALLUCINATION TEST PASSED: Fake Kafka citation was stripped and downgraded to UNVERIFIED!`);
    console.log(`   Reason: ${kafkaSkill.gapOrTradeoff}`);
  } else {
    console.error('❌ Anti-hallucination test failed: fake citation was not downgraded!');
    process.exit(1);
  }

  // 7. Inspect Valid Permalinks
  console.log('\n🔗 VERIFIED IMMUTABLE PERMALINKS:');
  for (const skill of verifiedAudit.auditedSkills) {
    if (skill.citations && skill.citations.length > 0) {
      console.log(`\n▶ [${skill.status}] ${skill.skillName}:`);
      for (const cit of skill.citations) {
        console.log(`   • File: ${cit.filePath} (${cit.startLine ? `Lines ${cit.startLine}-${cit.endLine}` : 'Full file'})`);
        console.log(`   • Permalink: ${cit.permalink}`);
      }
    }
  }

  console.log('\n🎉 ALL NODE 4 VERIFICATION CHECKS PASSED!');
}

runVerificationTest().catch((err) => {
  console.error('\n❌ Node 4 Test failed with error:', err);
  process.exit(1);
});
