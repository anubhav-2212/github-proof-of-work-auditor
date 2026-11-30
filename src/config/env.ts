import dotenv from 'dotenv';
dotenv.config();

export interface Config {
  geminiApiKey: string;
  geminiModel: string;
  githubToken?: string | undefined;
  logLevel: string;
}

export function getConfig(): Config {
  const geminiApiKey = process.env.GEMINI_API_KEY;
  if (!geminiApiKey) {
    throw new Error('Missing GEMINI_API_KEY in environment variables or .env file');
  }

  return {
    geminiApiKey,
    geminiModel: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
    githubToken: process.env.GITHUB_TOKEN || undefined,
    logLevel: process.env.LOG_LEVEL || 'info',
  };
}
