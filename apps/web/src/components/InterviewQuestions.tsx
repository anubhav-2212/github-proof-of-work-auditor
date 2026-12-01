'use client';

import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Code2, CheckCircle2 } from 'lucide-react';
import type { InterviewQuestion } from '../types';

interface InterviewQuestionsProps {
  questions: InterviewQuestion[];
}

export function InterviewQuestions({ questions }: InterviewQuestionsProps) {
  const [expandedIndices, setExpandedIndices] = useState<number[]>([0, 1, 2]);

  const toggleExpand = (idx: number) => {
    setExpandedIndices((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
    );
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 space-y-5">
      <div className="border-b border-zinc-100 dark:border-zinc-800 pb-4">
        <h2 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
          Tailored Technical Interview Guide ({questions.length} Questions)
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">
          Grounded in the candidate&apos;s actual repository architecture and missing patterns—never generic trivia.
        </p>
      </div>

      <div className="space-y-3">
        {questions.map((q, idx) => {
          const isExpanded = expandedIndices.includes(idx);

          return (
            <div
              key={idx}
              className="border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden bg-[#FAFAFA] dark:bg-zinc-950/50"
            >
              <button
                type="button"
                onClick={() => toggleExpand(idx)}
                className="w-full text-left p-4 sm:p-5 flex items-start justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/60 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-900">
                      Q{idx + 1}
                    </span>
                    <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                      {q.targetedSkillOrGap}
                    </span>
                  </div>
                  <h3 className="text-sm font-medium text-zinc-900 dark:text-zinc-100 leading-relaxed">
                    {q.question}
                  </h3>
                </div>

                <span className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 pt-0.5 shrink-0">
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4" />
                  ) : (
                    <ChevronDown className="w-4 h-4" />
                  )}
                </span>
              </button>

              {isExpanded && (
                <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-zinc-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 space-y-3">
                  <div className="flex items-start space-x-2.5 text-xs">
                    <Code2 className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">
                        Code Context:{' '}
                      </span>
                      <span className="font-mono text-zinc-600 dark:text-zinc-400">
                        {q.contextFromCandidateCode}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start space-x-2.5 text-xs bg-[#F9FAFB] dark:bg-zinc-950/60 p-3 rounded-md border border-zinc-200/80 dark:border-zinc-800">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium text-zinc-900 dark:text-zinc-100 block mb-0.5">
                        What Good Looks Like
                      </span>
                      <p className="text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {q.whatGoodLooksLike}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
