'use client';

import React from 'react';
import { CheckSquare, FolderGit2 } from 'lucide-react';
import { STATUS_DISPLAY, type GapClosingItem } from '../types';

interface GapClosingChecklistProps {
  checklist: GapClosingItem[];
}

export function GapClosingChecklist({ checklist }: GapClosingChecklistProps) {
  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-5">
      <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Candidate Gap-Closing Plan ({checklist.length} Actions)
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Concrete engineering tasks to turn missing or partial skills into Supported proof on GitHub.
        </p>
      </div>

      {checklist.length === 0 ? (
        <div className="p-6 text-center text-xs text-zinc-500 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-lg">
          No critical gaps detected for this role.
        </div>
      ) : (
        <div className="space-y-3">
          {checklist.map((item, idx) => {
            const statusMeta = STATUS_DISPLAY[item.currentStatus];

            return (
              <div
                key={idx}
                className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-4 sm:p-5 bg-[#FAFAFA] dark:bg-zinc-950/50 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                      0{idx + 1}
                    </span>
                    <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">
                      {item.skillName}
                    </h3>
                    <span
                      className={`inline-flex items-center space-x-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${statusMeta.pillClass}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dotClass}`} />
                      <span>{statusMeta.label}</span>
                    </span>
                  </div>

                  <div className="inline-flex items-center space-x-1.5 text-xs font-mono text-zinc-600 dark:text-zinc-400">
                    <FolderGit2 className="w-3.5 h-3.5 text-zinc-400" />
                    <span>{item.suggestedRepoOrPattern}</span>
                  </div>
                </div>

                <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <strong className="font-medium text-zinc-900 dark:text-zinc-100">
                    Recommended work:{' '}
                  </strong>
                  {item.recommendedAction}
                </p>

                <div className="flex items-start space-x-2 text-xs bg-white dark:bg-zinc-900 p-3 rounded-md border border-zinc-200/80 dark:border-zinc-800">
                  <CheckSquare className="w-4 h-4 text-blue-600 dark:text-blue-400 mt-0.5 shrink-0" />
                  <div>
                    <span className="font-medium text-zinc-900 dark:text-zinc-100">
                      Proof required to mark Supported:{' '}
                    </span>
                    <span className="text-zinc-600 dark:text-zinc-400">{item.expectedProof}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
