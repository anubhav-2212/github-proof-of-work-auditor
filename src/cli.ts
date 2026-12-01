import fs from 'node:fs';
import path from 'node:path';
import { parseJobDescription } from './nodes/parseJdNode.js';
import {
  formatJdTwoColumnTerminal,
  formatJdTwoColumnMarkdown,
  formatJdJson,
} from './formatters/jdTableFormatter.js';
import { runFullAudit } from './graph/auditorGraph.js';
import {
  formatAuditReportTerminal,
  formatAuditReportMarkdown,
} from './formatters/auditReportFormatter.js';

async function readInput(filePath?: string): Promise<string> {
  if (filePath) {
    const resolved = path.resolve(process.cwd(), filePath);
    if (!fs.existsSync(resolved)) {
      throw new Error(`File not found: ${resolved}`);
    }
    return fs.readFileSync(resolved, 'utf-8');
  }

  // If stdin has data
  if (!process.stdin.isTTY) {
    return new Promise((resolve, reject) => {
      let data = '';
      process.stdin.setEncoding('utf-8');
      process.stdin.on('data', (chunk) => {
        data += chunk;
      });
      process.stdin.on('end', () => resolve(data));
      process.stdin.on('error', (err) => reject(err));
    });
  }

  throw new Error('No input provided. Provide a file path or pipe via stdin.');
}

function parseCliArgs() {
  const args = process.argv.slice(2);
  const command = args[0];

  let filePath: string | undefined;
  let username: string | undefined;
  let format: 'terminal' | 'md' | 'json' = 'terminal';
  let outPath: string | undefined;

  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg === '--format' && i + 1 < args.length) {
      const val = args[++i]?.toLowerCase();
      if (val === 'md' || val === 'markdown') format = 'md';
      else if (val === 'json') format = 'json';
      else format = 'terminal';
    } else if (arg === '--out' && i + 1 < args.length) {
      outPath = args[++i];
    } else if ((arg === '--jd' || arg === '-j') && i + 1 < args.length) {
      filePath = args[++i];
    } else if ((arg === '--user' || arg === '-u') && i + 1 < args.length) {
      username = args[++i];
    } else if (!arg?.startsWith('-') && !filePath) {
      filePath = arg;
    }
  }

  return { command, filePath, username, format, outPath };
}

async function main() {
  const { command, filePath, username, format, outPath } = parseCliArgs();

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    console.log(`
CodeVouch (GitHub Proof-of-Work Auditor) - CLI

Usage:
  npx tsx src/cli.ts audit --jd <file> --user <github-username> [options]
  npx tsx src/cli.ts parse-jd [file] [options]

Commands:
  audit                Run full 5-node LangGraph audit on a candidate's GitHub profile against a JD
  parse-jd <file>      Parse a Job Description with Gemini and extract Must-Have vs Nice-to-Have skills

Options:
  --jd, -j <file>      Path to Job Description text file
  --user, -u <login>   Candidate GitHub username (e.g. anubhav-2212)
  --format <type>      Output format: 'terminal' (default), 'md', or 'json'
  --out <path>         Write output to file instead of stdout
  -h, --help           Show this help message

Examples:
  npx tsx src/cli.ts audit --jd test/fixtures/sampleJd.txt --user anubhav-2212
  npx tsx src/cli.ts audit --jd test/fixtures/sampleJd.txt --user anubhav-2212 --format md --out AUDIT_REPORT.md
  npx tsx src/cli.ts parse-jd test/fixtures/sampleJd.txt --format md
`);
    process.exit(0);
  }

  // Command 1: audit (Full 5-node pipeline)
  if (command === 'audit') {
    try {
      if (!filePath) {
        console.error('Error: Missing required --jd <file> parameter.');
        process.exit(1);
      }
      if (!username) {
        console.error('Error: Missing required --user <github-username> parameter.');
        process.exit(1);
      }

      const rawJd = await readInput(filePath);
      console.log(`\n🚀 Initializing CodeVouch LangGraph Pipeline...`);
      console.log(`👤 Target Candidate: @${username}`);
      console.log(`📄 Job Description:  ${filePath}\n`);

      const startTime = Date.now();
      const report = await runFullAudit(rawJd, username, {
        onProgress: (step, nodeName, desc) => {
          console.log(`  ⏳ [Step ${step}/5] ${desc}`);
        },
      });

      const elapsed = ((Date.now() - startTime) / 1000).toFixed(2);
      console.log(`\n✨ Full 5-Node Audit Pipeline Completed in ${elapsed}s!\n`);

      let output = '';
      if (format === 'md') {
        output = formatAuditReportMarkdown(report);
      } else if (format === 'json') {
        output = JSON.stringify(report, null, 2);
      } else {
        output = formatAuditReportTerminal(report);
      }

      if (outPath) {
        const resolvedOut = path.resolve(process.cwd(), outPath);
        fs.writeFileSync(resolvedOut, output, 'utf-8');
        console.log(`\n✅ Audit Report saved to: ${resolvedOut}`);
      } else {
        console.log('\n' + output);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`\n❌ Audit failed: ${msg}`);
      process.exit(1);
    }
  }
  // Command 2: parse-jd (Node 1 standalone)
  else if (command === 'parse-jd') {
    try {
      console.log('⏳ Ingesting and analyzing Job Description with Gemini...');
      const rawText = await readInput(filePath);

      if (!rawText.trim()) {
        console.error('Error: Job Description input is empty.');
        process.exit(1);
      }

      const parsedJd = await parseJobDescription(rawText);

      let output = '';
      if (format === 'md') {
        output = formatJdTwoColumnMarkdown(parsedJd);
      } else if (format === 'json') {
        output = formatJdJson(parsedJd);
      } else {
        output = formatJdTwoColumnTerminal(parsedJd);
      }

      if (outPath) {
        const resolvedOut = path.resolve(process.cwd(), outPath);
        fs.writeFileSync(resolvedOut, output, 'utf-8');
        console.log(`\n✅ Output saved to: ${resolvedOut}`);
      } else {
        console.log('\n' + output);
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error(`\n❌ Error parsing Job Description: ${msg}`);
      process.exit(1);
    }
  } else {
    console.error(`Unknown command: "${command}". Run with --help for usage.`);
    process.exit(1);
  }
}

main();
