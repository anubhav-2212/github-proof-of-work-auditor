import { StateGraph, START, END } from '@langchain/langgraph';
import { AuditorState, type AuditorStateType } from './state';
import { parseJdNode } from '../nodes/parseJdNode';
import { triageReposNode } from '../nodes/triageReposNode';
import { auditRepoNode } from '../nodes/auditRepoNode';
import { verifyCitationsNode } from '../nodes/verifyCitationsNode';
import { synthesizeReportNode } from '../nodes/synthesizeReportNode';
import type { AuditReport } from '../types/report';

/**
 * Constructs the 5-node Hybrid Deterministic + Agentic LangGraph workflow.
 * 
 * Pipeline flow:
 * START ──> parse_jd ──> triage_repos ──> audit_repo ──> verify_citations ──> synthesize_report ──> END
 */
export function buildAuditorGraph() {
  const workflow = new StateGraph(AuditorState)
    // 1. Agentic Node: Extract requirements from raw JD
    .addNode('parse_jd', parseJdNode)

    // 2. Deterministic Node: Single GraphQL query to triage candidate repos
    .addNode('triage_repos', triageReposNode)

    // 3. Agentic Node: Inspect high-signal files & commit diffs
    .addNode('audit_repo', auditRepoNode)

    // 4. Deterministic Node: Anti-hallucination gate & SHA permalinks
    .addNode('verify_citations', verifyCitationsNode)

    // 5. Agentic Node: Dual-Mode synthesis (Recruiter questions + Candidate checklist)
    .addNode('synthesize_report', synthesizeReportNode)

    // Edges connecting the pipeline
    .addEdge(START, 'parse_jd')
    .addEdge('parse_jd', 'triage_repos')
    .addEdge('triage_repos', 'audit_repo')
    .addEdge('audit_repo', 'verify_citations')
    .addEdge('verify_citations', 'synthesize_report')
    .addEdge('synthesize_report', END);

  return workflow.compile();
}

export const auditorGraph = buildAuditorGraph();

export interface RunAuditOptions {
  onProgress?: (step: number, nodeName: string, description: string) => void;
  signal?: AbortSignal;
}

/**
 * High-level orchestration function to execute the full 5-node audit pipeline.
 */
export async function runFullAudit(
  jdRaw: string,
  candidateUsername: string,
  options?: RunAuditOptions
): Promise<AuditReport> {
  if (options?.signal?.aborted) {
    throw new DOMException('Audit cancelled', 'AbortError');
  }

  const initialInput: Partial<AuditorStateType> = {
    jdRaw,
    candidateUsername,
    errors: [],
  };

  const stepDescriptions: Record<string, { step: number; desc: string }> = {
    parse_jd: { step: 1, desc: 'Extracting structured role requirements with Gemini...' },
    triage_repos: { step: 2, desc: `Querying GitHub GraphQL to triage repositories for @${candidateUsername}...` },
    audit_repo: { step: 3, desc: 'Inspecting high-signal code files & git commit diffs...' },
    verify_citations: { step: 4, desc: 'Validating code citations against GitHub git tree (Anti-Hallucination Gate)...' },
    synthesize_report: { step: 5, desc: 'Synthesizing Dual-Mode Proof-of-Work Report...' },
  };

  let finalState: Partial<AuditorStateType> = {};

  // Stream node-by-node updates
  const stream = await auditorGraph.stream(initialInput, {
    streamMode: 'updates',
    ...(options?.signal ? { signal: options.signal } : {}),
  });

  for await (const chunk of stream) {
    if (options?.signal?.aborted) {
      throw new DOMException('Audit cancelled', 'AbortError');
    }

    for (const [nodeName, nodeOutput] of Object.entries(chunk)) {
      finalState = { ...finalState, ...nodeOutput };

      const meta = stepDescriptions[nodeName];
      if (meta && options?.onProgress) {
        options.onProgress(meta.step, nodeName, meta.desc);
      }
    }
  }

  if (!finalState.finalReport) {
    throw new Error('Audit completed but no finalReport was produced by the graph.');
  }

  return finalState.finalReport;
}
