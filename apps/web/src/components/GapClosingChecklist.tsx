'use client';

import React from 'react';
import { Wrench, ArrowUpRight, CheckSquare } from 'lucide-react';
import type { GapClosingItem } from '../types';

interface GapClosingChecklistProps {
  checklist: GapClosingItem[];
}

export function GapClosingChecklist({ checklist }: GapClosingChecklistProps) {
  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="border-b border-slate-800/80 pb-5 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
            <Wrench className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <span>Candidate Self-Audit Mode</span>
              <span className="text-xs font-mono font-normal px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                Actionable Gap-Closing Roadmap
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Step-by-step engineering tasks to turn Unverified skills into Verified proof on your GitHub profile.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {checklist.map((item, idx) => {
          return (
            <div
              key={idx}
              className="border border-slate-800/80 rounded-xl p-5 bg-slate-950/40 hover:border-slate-700 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-amber-500/20 text-amber-300">
                    Step {idx + 1}
                  </span>
                  <span className="font-bold text-white text-sm">
                    {item.skillName}
                  </span>
                  <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                    {item.currentStatus}
                  </span>
                </div>

                <div className="text-xs font-mono text-slate-400 flex items-center space-x-1">
                  <span>Target:</span>
                  <strong className="text-indigo-400">{item.suggestedRepoOrPattern}</strong>
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800/80 text-slate-300">
                  <strong className="text-amber-400 block mb-1">Recommended Implementation:</strong>
                  <p>{item.recommendedAction}</p>
                </div>

                <div className="bg-emerald-950/20 p-3 rounded-lg border border-emerald-900/30 text-slate-300 flex items-start space-x-2">
                  <CheckSquare className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                  <div>
                    <strong className="text-emerald-400">Proof Required to Reach &ldquo;VERIFIED&rdquo;:</strong>
                    <p className="mt-0.5">{item.expectedProof}</p>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
