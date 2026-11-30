import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { SystemMessage, HumanMessage } from '@langchain/core/messages';
import { getConfig } from '../config/env.js';
import { type ParsedJd, ParsedJdSchema } from '../types/jd.js';
import type { AuditorStateType } from '../graph/state.js';

export const JD_EXTRACTION_SYSTEM_PROMPT = `You are an expert technical talent assessor and engineering architect.
Your task is to analyze a raw Job Description (JD) and extract an accurate, structured profile separating requirements into two strict categories:

1. MUST-HAVE SKILLS (Mandatory Requirements):
   - Non-negotiable technologies, core languages, frameworks, databases, and architectural competencies essential for the role.
   - Look for phrasing like: "must have", "required", "essential", "minimum of X years", "strong proficiency in", "core stack".
   - Include fundamental engineering competencies if explicitly required.

2. NICE-TO-HAVE SKILLS (Preferred / Bonus Qualifications):
   - Optional, secondary, bonus, or good-to-have technologies and domains.
   - Look for phrasing like: "nice to have", "bonus", "plus", "preferred", "familiarity with", "exposure to", "is a plus".

Categorize each skill into:
- language (e.g. TypeScript, Go, Rust, Python, Java)
- framework (e.g. React, Next.js, NestJS, FastAPI, Express)
- database (e.g. PostgreSQL, Redis, MongoDB, Cassandra, DynamoDB)
- infrastructure (e.g. Docker, Kubernetes, AWS, GCP, Terraform)
- system_design (e.g. Distributed Systems, Microservices, Event-Driven Architecture, High-Concurrency)
- testing_and_ci (e.g. Unit Testing, Jest, CI/CD pipelines, GitHub Actions)
- domain_knowledge (e.g. FinTech, Crypto/Web3, AI/ML, E-Commerce, Security)
- general (e.g. Agile, Mentorship, Cross-functional communication)

Rules:
- Be strict: Do NOT classify a "nice to have" skill as "must have", and do not omit any mandatory core requirement.
- Capture realistic detail in 'description' explaining what the candidate needs to do with that skill.
- Keep 'name' concise and standardized (e.g. "Go", "PostgreSQL", "Kubernetes", "Distributed Systems").`;

/**
 * Parses raw Job Description text into structured ParsedJd using Gemini and structured output.
 */
export async function parseJobDescription(jdText: string): Promise<ParsedJd> {
  const config = getConfig();

  const model = new ChatGoogleGenerativeAI({
    model: config.geminiModel,
    apiKey: config.geminiApiKey,
    temperature: 0.1,
  });

  const structuredModel = model.withStructuredOutput(ParsedJdSchema);

  const response = await structuredModel.invoke([
    new SystemMessage(JD_EXTRACTION_SYSTEM_PROMPT),
    new HumanMessage(`Please analyze the following Job Description and extract the structured role profile with Must-Have and Nice-to-Have skills:\n\n${jdText}`)
  ]);

  return response as ParsedJd;
}

/**
 * LangGraph node that consumes state.jdRaw and populates state.jdParsed.
 */
export async function parseJdNode(state: AuditorStateType): Promise<Partial<AuditorStateType>> {
  if (!state.jdRaw || state.jdRaw.trim().length === 0) {
    throw new Error('Cannot execute parseJdNode: state.jdRaw is empty or undefined.');
  }

  const parsedJd = await parseJobDescription(state.jdRaw);
  return {
    jdParsed: parsedJd
  };
}
