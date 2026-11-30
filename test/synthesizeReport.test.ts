import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJobDescription } from '../src/nodes/parseJdNode.js';
import { triageCandidateRepos } from '../src/nodes/triageReposNode.js';
import { auditSingleRepo } from '../src/nodes/auditRepoNode.js';
import { verifyCitationsForRepo } from '../src/nodes/verifyCitationsNode.js';
import { synthesizeAuditReport } from '../src/nodes/synthesizeReportNode.js';
import { formatAuditReportTerminal, formatAuditReportMarkdown } from '../src/formatters/auditReportFormatter.js';
import { AuditReportSchema } from '../src/types/report.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSynthesisTest() {
  console.log('🧪 Running automated verification for Node 5: Report Synthesizer & Dual Modes...\n');

  // 1. Node 1: Parse JD
  const fixturePath = path.resolve(__dirname, 'fixtures/sampleJd.txt');
  const sampleJdText = fs.readFileSync(fixturePath, 'utf-8');
  console.log('1️⃣ Parsing Job Description...');
  const parsedJd = await parseJobDescription(sampleJdText);

  // 2. Node 2: Triage repos
  const candidateUsername = 'anubhav-2212';
  console.log(`2️⃣ Triaging repositories for @${candidateUsername}...`);
  const { shortlistedRepos } = await triageCandidateRepos(candidateUsername, parsedJd, 20, 1);
  const targetRepo = shortlistedRepos[0]!;
  const [owner, name] = targetRepo.nameWithOwner.split('/');

  // 3. Node 3: Audit repo
  console.log(`3️⃣ Auditing candidate repository ${targetRepo.nameWithOwner}...`);
  const rawAudit = await auditSingleRepo(owner!, name!, targetRepo.latestCommitSha, parsedJd);

  // 4. Node 4: Verify citations
  console.log('4️⃣ Verifying citations against real git tree...');
  const verifiedAudit = await verifyCitationsForRepo(rawAudit);

  // 5. Node 5: Synthesize Final Report
  console.log('\n5️⃣ Synthesizing Final Proof-of-Work Report with Gemini (Node 5)...');
  const startTime = Date.now();
  const finalReport = await synthesizeAuditReport(candidateUsername, parsedJd, [verifiedAudit]);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`⏱️ Synthesis completed in ${elapsed}s!\n`);

  // Schema Validation
  console.log('🔍 Validating report conformance with AuditReportSchema...');
  const validation = AuditReportSchema.safeParse(finalReport);
  if (!validation.success) {
    console.error('❌ Schema validation failed:', validation.error.format());
    process.exit(1);
  }
  console.log('✅ Zod Schema validation PASSED!\n');

  // Test Terminal Formatter
  console.log('📺 Terminal Output Preview:');
  const terminalOutput = formatAuditReportTerminal(finalReport);
  console.log(terminalOutput);

  // Test Markdown Formatter
  console.log('\n📝 Testing Markdown Formatter:');
  const markdownOutput = formatAuditReportMarkdown(finalReport);
  if (!markdownOutput.includes('## Verified Evidence Matrix')) {
    console.error('❌ Markdown generation failed');
    process.exit(1);
  }
  console.log('✅ Markdown generated successfully.');

  console.log('\n🎉 ALL NODE 5 VERIFICATION CHECKS PASSED!');
}

runSynthesisTest().catch((err) => {
  console.error('\n❌ Node 5 Test failed with error:', err);
  process.exit(1);
});
