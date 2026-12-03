export interface GitHubTreeNode {
  path?: string;
  mode?: string;
  type?: string;
  sha?: string;
  size?: number;
  url?: string;
}

export interface ScoredFile {
  path: string;
  size: number;
  category: 'entrypoint' | 'route_api' | 'db_schema' | 'queue_worker' | 'middleware' | 'test' | 'config' | 'other';
  signalScore: number;
}

// Patterns that must always be excluded as noise
const IGNORED_PATH_PREFIXES = [
  'node_modules/',
  'dist/',
  'build/',
  '.next/',
  '.git/',
  '.turbo/',
  'vendor/',
  '.vscode/',
  '.idea/',
  'coverage/',
];

const IGNORED_FILES = [
  'package-lock.json',
  'yarn.lock',
  'pnpm-lock.yaml',
  'go.sum',
  'cargo.lock',
  'gemfile.lock',
  'composer.lock',
  '.ds_store',
  'thumbs.db',
];

const IGNORED_EXTENSIONS = [
  '.png',
  '.jpg',
  '.jpeg',
  '.gif',
  '.svg',
  '.ico',
  '.webp',
  '.pdf',
  '.zip',
  '.tar',
  '.gz',
  '.lock',
  '.min.js',
  '.min.css',
  '.map',
];

/**
 * Checks whether a file path should be ignored as non-code noise.
 */
export function isNoiseFile(filePath: string): boolean {
  const lower = filePath.toLowerCase();

  // Ignored directory prefixes
  if (IGNORED_PATH_PREFIXES.some((prefix) => lower.startsWith(prefix) || lower.includes(`/${prefix}`))) {
    return true;
  }

  // Ignored exact file names
  const basename = lower.split('/').pop() || '';
  if (IGNORED_FILES.includes(basename)) {
    return true;
  }

  // Ignored extensions
  if (IGNORED_EXTENSIONS.some((ext) => lower.endsWith(ext))) {
    return true;
  }

  return false;
}

/**
 * Analyzes and shortlists the top 4–6 highest-signal architectural files from a git tree.
 */
export function selectHighSignalFiles(tree: GitHubTreeNode[], maxFiles = 6): ScoredFile[] {
  const scoredFiles: ScoredFile[] = [];

  for (const node of tree) {
    if (node.type !== 'blob' || !node.path) continue;
    if (isNoiseFile(node.path)) continue;

    const lower = node.path.toLowerCase();
    const size = node.size || 0;

    // Skip excessively large files (> 500 KB, likely bundled assets or datasets)
    if (size > 500 * 1024) continue;

    let signalScore = 10;
    let category: ScoredFile['category'] = 'other';

    // 1. Entrypoints / Main application boots
    if (
      lower.endsWith('main.go') ||
      lower.endsWith('app.ts') ||
      lower.endsWith('app.js') ||
      lower.endsWith('server.ts') ||
      lower.endsWith('server.js') ||
      lower.endsWith('index.ts') ||
      lower.endsWith('index.js') ||
      lower.endsWith('main.py')
    ) {
      signalScore = 50;
      category = 'entrypoint';
    }
    // 2. Database schemas & models
    else if (
      lower.includes('prisma/schema') ||
      lower.includes('/models/') ||
      lower.includes('/schema') ||
      lower.includes('schema.sql') ||
      lower.includes('/entities/') ||
      lower.includes('/migrations/')
    ) {
      signalScore = 45;
      category = 'db_schema';
    }
    // 3. Queues, Workers & Event streaming
    else if (
      lower.includes('queue') ||
      lower.includes('worker') ||
      lower.includes('kafka') ||
      lower.includes('rabbitmq') ||
      lower.includes('pubsub') ||
      lower.includes('event') ||
      lower.includes('stream')
    ) {
      signalScore = 45;
      category = 'queue_worker';
    }
    // 4. Routes, Controllers, API endpoints
    else if (
      lower.includes('/routes/') ||
      lower.includes('/controllers/') ||
      lower.includes('/handlers/') ||
      lower.includes('/api/') ||
      lower.includes('/endpoints/')
    ) {
      signalScore = 40;
      category = 'route_api';
    }
    // 5. Automated tests (Crucial for Proof-of-Work testing competency)
    else if (
      lower.includes('.test.') ||
      lower.includes('.spec.') ||
      lower.endsWith('_test.go') ||
      lower.includes('/test/') ||
      lower.includes('/tests/') ||
      lower.includes('__tests__/')
    ) {
      signalScore = 38;
      category = 'test';
    }
    // 6. Middleware & Authentication
    else if (lower.includes('/middleware/') || lower.includes('/auth/') || lower.includes('/guards/')) {
      signalScore = 35;
      category = 'middleware';
    }
    // 7. Core configs (Docker, K8s, CI)
    else if (
      lower.endsWith('dockerfile') ||
      lower.endsWith('docker-compose.yml') ||
      lower.includes('.github/workflows')
    ) {
      signalScore = 30;
      category = 'config';
    }

    scoredFiles.push({
      path: node.path,
      size,
      category,
      signalScore,
    });
  }

  // Sort descending by signal score, then preferring moderate file size (not empty, not huge)
  scoredFiles.sort((a, b) => b.signalScore - a.signalScore || b.size - a.size);

  // Return the top maxFiles (ensuring variety across categories if possible)
  return scoredFiles.slice(0, maxFiles);
}
