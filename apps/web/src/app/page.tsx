'use client';

import React, { useEffect, useRef, useState } from 'react';
import dynamic from 'next/dynamic';
import { Play, Loader2, AlertCircle, User, FileText, Square } from 'lucide-react';
import type { AuditReport, ProgressEventPayload } from '@/types';

// Lazy-load SSE progress feed and split-screen report workspace only when an audit runs
const LiveProgressFeed = dynamic(
  () => import('@/components/LiveProgressFeed').then((mod) => mod.LiveProgressFeed),
  { ssr: false }
);

const ReportWorkspace = dynamic(
  () => import('@/components/ReportWorkspace').then((mod) => mod.ReportWorkspace),
  {
    ssr: false,
    loading: () => (
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 animate-pulse space-y-4">
        <div className="h-5 w-48 bg-zinc-200 dark:bg-zinc-800 rounded" />
        <div className="h-4 w-72 bg-zinc-100 dark:bg-zinc-800/60 rounded" />
        <div className="h-64 w-full bg-zinc-100 dark:bg-zinc-800/40 rounded-lg" />
      </div>
    ),
  }
);

const SAMPLE_OUTBOX_JD = `Job Title: Founder's Office Intern (AI & Automations)
Company: Outbox Labs

About the role:
At Outbox Labs, we are building products that help businesses grow faster through automation, AI, and modern SaaS.
You will work directly with the founder and leadership team, solving real business problems across growth, operations, product, and execution.

What You Will Do:
- Build AI-powered workflows to automate operations.
- Research competitors and identify growth opportunities.
- Improve user onboarding and internal processes.
- Turn messy ideas into structured execution plans.

Candidate Profile & Requirements:
- Proven experience in AI implementation and automations.
- Think in systems rather than tasks.
- Hands-on experience building prototypes, MVPs, and modern productivity tooling.
- Comfort with APIs, scripting, LLM integrations, and workflow automation.
- Love startups, technology, and building things from scratch.`;

const SAMPLE_DISTRIBUTED_JD = `Job Title: Senior Backend Engineer - High-Throughput Distributed Systems
Company: Nexus Infrastructure Labs

Requirements:
- 5+ years of production experience building distributed backend systems in Go (Golang) or Rust.
- Deep expertise in PostgreSQL or MySQL, including schema modeling, distributed locks, and query optimization.
- Production experience designing and deploying microservices using Kubernetes (K8s), Docker, and Helm.
- Solid understanding of distributed system fundamentals: consensus algorithms (Raft/Paxos), CAP theorem, and event streaming.
- Hands-on experience with high-performance gRPC and RESTful APIs with Protobuf.
- Strong proficiency in writing automated unit tests and integration benchmarks.`;

export default function HomePage() {
  const [username, setUsername] = useState('anubhav-2212');
  const [jdText, setJdText] = useState(SAMPLE_OUTBOX_JD);
  const [focusMode, setFocusMode] = useState<'review' | 'gaps'>('review');
  const [isAuditing, setIsAuditing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [events, setEvents] = useState<ProgressEventPayload[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [cancelledNotice, setCancelledNotice] = useState(false);
  const [report, setReport] = useState<AuditReport | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const cancelAudit = () => {
    abortControllerRef.current?.abort();
    abortControllerRef.current = null;
    setIsAuditing(false);
    setCancelledNotice(true);
  };

  const startAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !jdText.trim()) return;

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsAuditing(true);
    setCurrentStep(1);
    setEvents([]);
    setError(null);
    setCancelledNotice(false);
    setReport(null);

    try {
      const response = await fetch('/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText, username }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new Error(`Server returned status ${response.status}`);
      }

      const reader = response.body?.getReader();
      if (!reader) throw new Error('Failed to read response stream');

      const decoder = new TextDecoder();
      let buffer = '';

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n\n');
        buffer = lines.pop() || '';

        for (const line of lines) {
          if (!line.trim()) continue;

          const eventMatch = line.match(/^event:\s*(.+)$/m);
          const dataMatch = line.match(/^data:\s*(.+)$/m);

          const eventName = eventMatch ? eventMatch[1]?.trim() : 'message';
          const dataJson = dataMatch ? dataMatch[1]?.trim() : '';

          if (dataJson) {
            let parsed: Record<string, unknown>;
            try {
              parsed = JSON.parse(dataJson) as Record<string, unknown>;
            } catch {
              continue;
            }

            if (eventName === 'progress') {
              setCurrentStep(Number(parsed.step) || 1);
              setEvents((prev) => [
                ...prev,
                parsed as unknown as ProgressEventPayload,
              ]);
            } else if (eventName === 'complete') {
              setReport(parsed.report as AuditReport);
              setIsAuditing(false);
            } else if (eventName === 'error') {
              throw new Error(
                typeof parsed.error === 'string'
                  ? parsed.error
                  : 'Audit encountered an error'
              );
            }
          }
        }
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setIsAuditing(false);
        return;
      }
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setIsAuditing(false);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
    }
  };

  return (
    <div className="space-y-8">
      {/* Compact Editorial Header */}
      <div className="max-w-3xl space-y-1.5">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          Verify real code citations, not resume keywords.
        </h1>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Compare a Job Description against public GitHub repositories with verified commit-SHA permalinks.
        </p>
      </div>

      {/* Audit Setup Form */}
      <form
        onSubmit={startAudit}
        className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6 space-y-5"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          {/* Username Input */}
          <div className="md:col-span-4 space-y-1.5">
            <label
              htmlFor="github-username"
              className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center space-x-1.5"
            >
              <User className="w-3.5 h-3.5 text-zinc-400" />
              <span>GitHub Username</span>
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400 font-mono text-sm">
                @
              </span>
              <input
                id="github-username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. anubhav-2212"
                className="w-full bg-[#FAFAFA] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-7 pr-3 py-2 text-sm font-mono text-zinc-900 dark:text-zinc-100 placeholder-zinc-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition"
                required
              />
            </div>
            <p className="text-[11px] text-zinc-500">
              Triages up to 20 public non-fork repos via GraphQL.
            </p>
          </div>

          {/* JD Presets */}
          <div className="md:col-span-8 space-y-1.5">
            <span className="text-xs font-medium text-zinc-700 dark:text-zinc-300 flex items-center space-x-1.5">
              <FileText className="w-3.5 h-3.5 text-zinc-400" />
              <span>Load Sample Job Description</span>
            </span>
            <div className="flex flex-wrap gap-2 pt-0.5">
              <button
                type="button"
                onClick={() => setJdText(SAMPLE_OUTBOX_JD)}
                className="px-3 py-2 rounded-lg text-xs font-medium bg-[#FAFAFA] dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 transition"
              >
                Outbox Labs: Founder&apos;s Office (AI &amp; Automations)
              </button>
              <button
                type="button"
                onClick={() => setJdText(SAMPLE_DISTRIBUTED_JD)}
                className="px-3 py-2 rounded-lg text-xs font-medium bg-[#FAFAFA] dark:bg-zinc-950 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800 transition"
              >
                Nexus Labs: Distributed Systems (Go / Rust / K8s)
              </button>
            </div>
          </div>
        </div>

        {/* JD Textarea */}
        <div className="space-y-1.5">
          <label
            htmlFor="jd-textarea"
            className="text-xs font-medium text-zinc-700 dark:text-zinc-300 block"
          >
            Target Job Description
          </label>
          <textarea
            id="jd-textarea"
            rows={7}
            value={jdText}
            onChange={(e) => setJdText(e.target.value)}
            placeholder="Paste a Job Description here…"
            className="w-full bg-[#FAFAFA] dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-lg p-3.5 text-xs font-mono text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition leading-relaxed resize-y"
            required
          />
        </div>

        {/* Error Alert */}
        {error && (
          <div className="p-3.5 rounded-lg bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 flex items-start space-x-2.5 text-xs text-rose-800 dark:text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-600 dark:text-rose-400 mt-0.5 shrink-0" />
            <div>
              <span className="font-semibold">Audit failed: </span>
              <span>{error}</span>
              <p className="mt-1 text-[11px] text-rose-600 dark:text-rose-400">
                Check that <code className="font-mono bg-rose-100 dark:bg-rose-950 px-1 py-0.5 rounded">GEMINI_API_KEY</code> and{' '}
                <code className="font-mono bg-rose-100 dark:bg-rose-950 px-1 py-0.5 rounded">GITHUB_TOKEN</code> are set in your environment variables.
              </p>
            </div>
          </div>
        )}

        {/* Footer Action Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="inline-flex items-center p-0.5 rounded-lg bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 self-start">
            <button
              type="button"
              onClick={() => setFocusMode('review')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                focusMode === 'review'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Recruiter Review
            </button>
            <button
              type="button"
              onClick={() => setFocusMode('gaps')}
              className={`px-3 py-1 rounded-md text-xs font-medium transition ${
                focusMode === 'gaps'
                  ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 shadow-sm'
                  : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-800 dark:hover:text-zinc-200'
              }`}
            >
              Candidate Self-Audit
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {isAuditing && (
              <button
                type="button"
                onClick={cancelAudit}
                className="inline-flex items-center justify-center space-x-1.5 px-3.5 py-2.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 border border-zinc-200 dark:border-zinc-700 transition"
              >
                <Square className="w-3 h-3 fill-current" />
                <span>Stop</span>
              </button>
            )}

            <button
              type="submit"
              disabled={isAuditing}
              className={`inline-flex items-center justify-center space-x-2 px-5 py-2.5 rounded-lg text-xs font-medium text-white transition ${
                isAuditing
                  ? 'bg-blue-400 dark:bg-blue-800 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {isAuditing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Auditing @{username}…</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-white" />
                  <span>Run CodeVouch Audit</span>
                </>
              )}
            </button>
          </div>
        </div>

        {cancelledNotice && !isAuditing && (
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            Audit stopped. You can edit the inputs above and run again anytime.
          </p>
        )}
      </form>

      {/* Live SSE Pipeline Tracker */}
      {(isAuditing || events.length > 0) && (
        <LiveProgressFeed
          currentStep={currentStep}
          events={events}
          isComplete={!isAuditing && report !== null}
          candidateUsername={username}
        />
      )}

      {/* Split-Screen Match Review & Dual-Mode Tabs */}
      {report && (
        <ReportWorkspace
          report={report}
          initialTab={focusMode === 'gaps' ? 'gaps' : 'review'}
        />
      )}
    </div>
  );
}
