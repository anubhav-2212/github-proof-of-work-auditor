import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseJobDescription } from '../src/nodes/parseJdNode.js';
import {
  formatJdTwoColumnTerminal,
  formatJdTwoColumnMarkdown,
  formatJdJson
} from '../src/formatters/jdTableFormatter.js';
import { ParsedJdSchema } from '../src/types/jd.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
console.log(__filename);
console.log(__dirname);

async function runTests() {
  console.log('🧪 Running automated verification for Node 1: JD Parser & Visualizer...\n');

  const fixturePath = path.resolve(__dirname, 'fixtures/sampleJd.txt');
  console.log(fixturePath)
  if (!fs.existsSync(fixturePath)) {
    throw new Error(`Fixture not found: ${fixturePath}`);
  }
  

  const sampleJdText = fs.readFileSync(fixturePath, 'utf-8');
  console.log(`📄 Loaded sample JD fixture (${sampleJdText.length} characters)`);

  console.log('🚀 Invoking parseJobDescription with Gemini...');
  const startTime = Date.now();
  const parsed = await parseJobDescription(sampleJdText);
  const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
  console.log(`⏱️ Completed in ${elapsed}s\n`);

  // Schema validation
  console.log('🔍 Validating schema conformance with Zod...');
  const parseResult = ParsedJdSchema.safeParse(parsed);
  if (!parseResult.success) {
    console.error('❌ Schema validation failed:', parseResult.error.format());
    process.exit(1);
  }
  console.log('✅ Schema validation PASSED');

  // Verify Role & Metadata
  console.log(`📌 Extracted Role: "${parsed.roleTitle}"`);
  console.log(`📌 Experience Level: "${parsed.experienceLevel}"`);
  console.log(`📌 Domain: "${parsed.domain || 'N/A'}"`);
  console.log(`📌 Summary: "${parsed.summary}"`);

  // Assertions on Must-Have skills
  if (!parsed.mustHaveSkills || parsed.mustHaveSkills.length === 0) {
    console.error('❌ Assertion failed: mustHaveSkills is empty');
    process.exit(1);
  }
  console.log(`✅ Must-Have Skills extracted: ${parsed.mustHaveSkills.length} items`);

  // Assertions on Nice-to-Have skills
  if (!parsed.niceToHaveSkills || parsed.niceToHaveSkills.length === 0) {
    console.error('❌ Assertion failed: niceToHaveSkills is empty');
    process.exit(1);
  }
  console.log(`✅ Nice-to-Have Skills extracted: ${parsed.niceToHaveSkills.length} items`);

  // Verify formatters execute without error
  console.log('\n🔍 Testing Two-Column Terminal Formatter:');
  const terminalView = formatJdTwoColumnTerminal(parsed);
  console.log(terminalView);

  console.log('\n🔍 Testing Markdown Formatter:');
  const markdownView = formatJdTwoColumnMarkdown(parsed);
  if (!markdownView.includes('| Must-Have Skills (Required) | Nice-to-Have Skills (Preferred / Bonus) |')) {
    console.error('❌ Markdown format validation failed');
    process.exit(1);
  }
  console.log('✅ Markdown Two-Column table generated successfully.');

  console.log('\n🔍 Testing JSON Formatter:');
  const jsonView = formatJdJson(parsed);
  JSON.parse(jsonView);
  console.log('✅ JSON format validation PASSED');

  console.log('\n🎉 ALL VERIFICATION CHECKS PASSED FOR NODE 1!');
}

runTests().catch(err => {
  console.error('❌ Test failed with error:', err);
  process.exit(1);
});
