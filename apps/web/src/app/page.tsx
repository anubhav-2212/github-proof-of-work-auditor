'use client';

import React, { useState } from 'react';
import { ShieldCheck, Play, Sparkles, RefreshCw, AlertCircle, FileText, User } from 'lucide-react';
import { LiveProgressFeed } from '../components/LiveProgressFeed';
import { ReportHeader } from '../components/ReportHeader';
import { EvidenceMatrix } from '../components/EvidenceMatrix';
import { InterviewQuestions } from '../components/InterviewQuestions';
import { GapClosingChecklist } from '../components/GapClosingChecklist';
import type { AuditReport, ProgressEventPayload } from '../types';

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
  const [isAuditing, setIsAuditing] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [events, setEvents] = useState<ProgressEventPayload[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<AuditReport | null>(null);

  const startAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !jdText.trim()) return;

    setIsAuditing(true);
    setCurrentStep(1);
    setEvents([]);
    setError(null);
    setReport(null);

    try {
      const response = await fetch('http://localhost:4000/api/audit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jdText, username }),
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

          // Parse event and data
          const eventMatch = line.match(/^event:\s*(.+)$/m);
          const dataMatch = line.match(/^data:\s*(.+)$/m);

          const eventName = eventMatch ? eventMatch[1]?.trim() : 'message';
          const dataJson = dataMatch ? dataMatch[1]?.trim() : '';

          if (dataJson) {
            try {
              const parsed = JSON.parse(dataJson);

              if (eventName === 'progress') {
                setCurrentStep(parsed.step);
                setEvents((prev) => [...prev, parsed]);
              } else if (eventName === 'complete') {
                setReport(parsed.report);
                setIsAuditing(false);
              } else if (eventName === 'error') {
                throw new Error(parsed.error || 'Audit encountered an error');
              }
            } catch (err: unknown) {
              console.error('Failed to parse SSE event data:', err);
            }
          }
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      setError(msg);
      setIsAuditing(false);
    }
  };

  return (
    <div className="space-y-10">
      {/* Hero Header */}
      <div className="text-center max-w-3xl mx-auto space-y-3">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 text-xs font-mono">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Anti-Hallucination Proof-of-Work Auditor</span>
        </div>
        <h1 className="text-4xl sm:text-5xl font-black text-white tracking-tight">
          Verify Real Code Citations, Not Resume Buzzwords.
        </h1>
        <p className="text-sm sm:text-base text-slate-400">
          Audits candidate GitHub repositories against Job Descriptions using a 5-node LangGraph pipeline.
          Generates verified commit-SHA permalinks, 3 targeted interview questions, and a Gap-Closing Checklist.
        </p>
      </div>

      {/* Input Form Section */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-xl backdrop-blur-sm max-w-4xl mx-auto">
        <form onSubmit={startAudit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Username Input */}
            <div className="space-y-2">
              <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold flex items-center space-x-1.5">
                <User className="w-3.5 h-3.5 text-indigo-400" />
                <span>GitHub Username</span>
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-mono text-sm">
                  @
                </span>
                <input
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="e.g. anubhav-2212"
                  className="w-full bg-slate-950/90 border border-slate-800 rounded-xl pl-8 pr-4 py-2.5 text-sm font-mono text-white placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition"
                  required
                />
              </div>
              <p className="text-[11px] text-slate-500">
                Single GraphQL query triages up to 20 candidate-owned repos.
              </p>
            </div>

            {/* Quick Load Presets */}
            <div className="md:col-span-2 space-y-2">
              <span className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold flex items-center space-x-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-400" />
                <span>Sample Job Description Presets</span>
              </span>
              <div className="flex flex-wrap gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setJdText(SAMPLE_OUTBOX_JD)}
                  className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-indigo-300 border border-indigo-500/20 transition"
                >
                  Outbox Labs: Founder&apos;s Office (AI & Automations)
                </button>
                <button
                  type="button"
                  onClick={() => setJdText(SAMPLE_DISTRIBUTED_JD)}
                  className="px-3 py-2 rounded-xl text-xs font-medium bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700/60 transition"
                >
                  Nexus Labs: Distributed Systems (Go/Rust/K8s)
                </button>
              </div>
            </div>
          </div>

          {/* Job Description Textarea */}
          <div className="space-y-2">
            <label className="text-xs font-mono uppercase tracking-wider text-slate-300 font-semibold">
              Target Job Description (JD)
            </label>
            <textarea
              rows={8}
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              placeholder="Paste any full job description here..."
              className="w-full bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-xs font-mono text-slate-200 placeholder-slate-600 focus:outline-none focus:border-indigo-500 transition leading-relaxed resize-y"
              required
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-4 rounded-xl bg-rose-950/30 border border-rose-900/50 flex items-start space-x-3 text-xs text-rose-300">
              <AlertCircle className="w-4 h-4 text-rose-400 mt-0.5 shrink-0" />
              <div>
                <strong className="block font-semibold">Audit Error:</strong>
                <p>{error}</p>
                <p className="mt-1 text-[11px] text-rose-400">
                  Ensure the backend API server is running on <code className="bg-rose-950/80 px-1 py-0.5 rounded">http://localhost:4000</code>.
                </p>
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isAuditing}
            className={`w-full py-3.5 px-6 rounded-xl font-semibold text-sm transition flex items-center justify-center space-x-2 shadow-lg shadow-indigo-500/20 ${
              isAuditing
                ? 'bg-indigo-600/50 text-slate-300 cursor-not-allowed'
                : 'bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white'
            }`}
          >
            {isAuditing ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Auditing @{username} via LangGraph Pipeline...</span>
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run Proof-of-Work Audit</span>
              </>
            )}
          </button>
        </form>
      </div>

      {/* Real-Time Stepper Progress Stream */}
      {(isAuditing || events.length > 0) && (
        <div className="max-w-4xl mx-auto">
          <LiveProgressFeed
            currentStep={currentStep}
            events={events}
            isComplete={!isAuditing && report !== null}
            candidateUsername={username}
          />
        </div>
      )}

      {/* Complete Audit Report Results */}
      {report && (
        <div className="space-y-8 max-w-5xl mx-auto pt-4">
          <ReportHeader report={report} />
          <EvidenceMatrix items={report.evidenceMatrix} />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <InterviewQuestions questions={report.interviewQuestions} />
            <GapClosingChecklist checklist={report.gapClosingChecklist} />
          </div>
        </div>
      )}
    </div>
  );
}
