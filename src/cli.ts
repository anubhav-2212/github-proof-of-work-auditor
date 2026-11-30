import fs from 'node:fs';
import path from 'node:path';
import { parseJobDescription } from './nodes/parseJdNode.js';
import {
  formatJdTwoColumnTerminal,
  formatJdTwoColumnMarkdown,
  formatJdJson
} from './formatters/jdTableFormatter.js';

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
      process.stdin.on('data', chunk => { data += chunk; });
      process.stdin.on('end', () => resolve(data));
      process.stdin.on('error', err => reject(err));
    });
  }

  throw new Error('No input provided. Provide a file path (e.g. `npx tsx src/cli.ts parse-jd path/to/jd.txt`) or pipe via stdin.');
}

function parseCliArgs() {
  const args = process.argv.slice(2);
  const command = args[0];

  let filePath: string | undefined;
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
    } else if (!arg?.startsWith('-') && !filePath) {
      filePath = arg;
    }
  }

  return { command, filePath, format, outPath };
}

async function main() {
  const { command, filePath, format, outPath } = parseCliArgs();

  if (!command || command === 'help' || command === '--help' || command === '-h') {
    console.log(`
GitHub Proof-of-Work Auditor - CLI

Usage:
  npx tsx src/cli.ts parse-jd [file] [options]
  cat jd.txt | npx tsx src/cli.ts parse-jd [options]

Commands:
  parse-jd <file>      Parse a Job Description through Gemini and extract Must-Have vs Nice-to-Have skills

Options:
  --format <type>      Output format: 'terminal' (default), 'md', or 'json'
  --out <path>         Write formatted output to a file instead of stdout
  -h, --help           Show this help message

Examples:
  npx tsx src/cli.ts parse-jd test/fixtures/sampleJd.txt
  npx tsx src/cli.ts parse-jd test/fixtures/sampleJd.txt --format md --out JD_SKILLS.md
  cat jd.txt | npx tsx src/cli.ts parse-jd --format json
`);
    process.exit(0);
  }

  if (command === 'parse-jd') {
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
    console.error(`Unknown command: ${command}. Run with --help for usage.`);
    process.exit(1);
  }
}

main();
