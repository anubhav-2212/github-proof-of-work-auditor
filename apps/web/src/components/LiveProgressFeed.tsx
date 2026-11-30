'use client';

import React from 'react';
import { CheckCircle2, CircleDashed, Terminal, ArrowRight } from 'lucide-react';
import type { ProgressEventPayload } from '../types';

interface LiveProgressFeedProps {
  currentStep: number;
  events: ProgressEventPayload[];
  isComplete: boolean;
  candidateUsername?: string;
}

const STEP_LABELS = [
  'Extracting Requirements with Gemini',
  'GraphQL Candidate Repository Triage',
  'Deep AST & Commit Diff Code Audit',
  'Anti-Hallucination Gate & Permalinks',
  'Dual-Mode Synthesis & Gap Analysis',
];

export function LiveProgressFeed({
  currentStep,
  events,
  isComplete,
  candidateUsername,
}: LiveProgressFeedProps) {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-6">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
            <Terminal className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className="font-semibold text-white">LangGraph Real-Time Pipeline</h3>
            <p className="text-xs text-slate-400">
              {isComplete
                ? 'All 5 nodes finished execution'
                : `Auditing @${candidateUsername || 'candidate'} live...`}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {!isComplete && (
            <span className="flex h-2.5 w-2.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          )}
          <span className="text-xs font-mono text-slate-400">
            {isComplete ? 'Complete' : `Step ${currentStep} of 5`}
          </span>
        </div>
      </div>

      {/* Stepper Progress Bar */}
      <div className="grid grid-cols-5 gap-2 mb-6">
        {STEP_LABELS.map((label, idx) => {
          const stepNum = idx + 1;
          const isDone = currentStep > stepNum || isComplete;
          const isCurrent = currentStep === stepNum && !isComplete;

          return (
            <div key={idx} className="flex flex-col space-y-2">
              <div
                className={`h-1.5 rounded-full transition-all duration-500 ${
                  isDone
                    ? 'bg-emerald-500 shadow-sm shadow-emerald-500/50'
                    : isCurrent
                    ? 'bg-indigo-500 animate-pulse'
                    : 'bg-slate-800'
                }`}
              />
              <span
                className={`text-[11px] leading-tight font-medium truncate ${
                  isDone
                    ? 'text-emerald-400'
                    : isCurrent
                    ? 'text-indigo-400 font-semibold'
                    : 'text-slate-500'
                }`}
              >
                {stepNum}. {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Live Terminal Log Stream */}
      <div className="bg-slate-950/80 rounded-xl p-4 font-mono text-xs border border-slate-800/80 max-h-52 overflow-y-auto space-y-2">
        {events.length === 0 ? (
          <div className="text-slate-500 flex items-center space-x-2">
            <CircleDashed className="w-3.5 h-3.5 animate-spin" />
            <span>Connecting to Express Server-Sent Events stream...</span>
          </div>
        ) : (
          events.map((ev, i) => (
            <div key={i} className="flex items-start space-x-2 text-slate-300">
              <span className="text-indigo-400 select-none">›</span>
              <span className="text-slate-500 select-none">
                [{new Date(ev.timestamp).toLocaleTimeString()}]
              </span>
              <span className="text-emerald-400 font-semibold">{ev.nodeName}:</span>
              <span>{ev.description}</span>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
