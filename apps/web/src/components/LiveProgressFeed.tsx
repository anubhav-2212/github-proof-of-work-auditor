'use client';

import React, { useState } from 'react';
import { Check, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';
import type { ProgressEventPayload } from '../types';

interface LiveProgressFeedProps {
  currentStep: number;
  events: ProgressEventPayload[];
  isComplete: boolean;
  candidateUsername?: string;
}

const STEP_LABELS = [
  'Parse JD',
  'Triage Repos',
  'Audit Code',
  'Verify Permalinks',
  'Synthesize',
];

export function LiveProgressFeed({
  currentStep,
  events,
  isComplete,
  candidateUsername,
}: LiveProgressFeedProps) {
  const [showLogs, setShowLogs] = useState(false);
  const latestEvent = events[events.length - 1];

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5">
      {/* Header Row */}
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center space-x-2.5">
          {isComplete ? (
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              <Check className="w-3 h-3" />
            </span>
          ) : (
            <Loader2 className="w-4 h-4 text-blue-600 dark:text-blue-400 animate-spin" />
          )}
          <span className="text-sm font-medium text-zinc-900 dark:text-zinc-100">
            {isComplete
              ? `Audit complete for @${candidateUsername || 'candidate'}`
              : `Auditing @${candidateUsername || 'candidate'}…`}
          </span>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
            {isComplete ? '5 / 5 steps' : `Step ${Math.min(currentStep, 5)} of 5`}
          </span>
          {events.length > 0 && (
            <button
              type="button"
              onClick={() => setShowLogs((prev) => !prev)}
              className="text-xs text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 inline-flex items-center space-x-1 px-2 py-1 rounded border border-zinc-200 dark:border-zinc-800 transition"
            >
              <span>{showLogs ? 'Hide log' : 'View log'}</span>
              {showLogs ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Horizontal 5-Step Progress Track */}
      <div className="grid grid-cols-5 gap-2 sm:gap-3">
        {STEP_LABELS.map((label, idx) => {
          const stepNum = idx + 1;
          const isDone = currentStep > stepNum || isComplete;
          const isCurrent = currentStep === stepNum && !isComplete;

          return (
            <div key={label} className="space-y-1.5">
              <div
                className={`h-1 rounded-full transition-colors duration-300 ${
                  isDone
                    ? 'bg-blue-600 dark:bg-blue-500'
                    : isCurrent
                    ? 'bg-blue-300 dark:bg-blue-700 animate-pulse'
                    : 'bg-zinc-200 dark:bg-zinc-800'
                }`}
              />
              <p
                className={`text-[11px] truncate ${
                  isDone
                    ? 'text-zinc-900 dark:text-zinc-100 font-medium'
                    : isCurrent
                    ? 'text-blue-600 dark:text-blue-400 font-medium'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
              >
                {stepNum}. {label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Compact Current Status Line */}
      {!showLogs && latestEvent && !isComplete && (
        <p className="mt-4 text-xs font-mono text-zinc-500 dark:text-zinc-400 truncate">
          {latestEvent.nodeName}: {latestEvent.description}
        </p>
      )}

      {/* Collapsible Full Monospace Activity Stream */}
      {showLogs && events.length > 0 && (
        <div className="mt-4 pt-3 border-t border-zinc-100 dark:border-zinc-800 font-mono text-xs space-y-1.5 max-h-44 overflow-y-auto text-zinc-600 dark:text-zinc-400">
          {events.map((ev, i) => (
            <div key={i} className="flex items-start space-x-2">
              <span className="text-zinc-400 dark:text-zinc-600 select-none shrink-0">
                [{new Date(ev.timestamp).toLocaleTimeString()}]
              </span>
              <span className="text-blue-600 dark:text-blue-400 font-medium shrink-0">
                {ev.nodeName}
              </span>
              <span>{ev.description}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
