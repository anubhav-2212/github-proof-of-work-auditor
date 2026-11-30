'use client';

import React, { useState } from 'react';
import { HelpCircle, ChevronDown, ChevronUp, Sparkles, Code2 } from 'lucide-react';
import type { InterviewQuestion } from '../types';

interface InterviewQuestionsProps {
  questions: InterviewQuestion[];
}

export function InterviewQuestions({ questions }: InterviewQuestionsProps) {
  const [expandedIndices, setExpandedIndices] = useState<number[]>([0]);

  const toggleExpand = (idx: number) => {
    if (expandedIndices.includes(idx)) {
      setExpandedIndices(expandedIndices.filter((i) => i !== idx));
    } else {
      setExpandedIndices([...expandedIndices, idx]);
    }
  };

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="border-b border-slate-800/80 pb-5 mb-6">
        <div className="flex items-center space-x-2.5">
          <div className="p-2 bg-purple-500/10 border border-purple-500/20 rounded-lg text-purple-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white flex items-center space-x-2">
              <span>Recruiter & Engineering Manager Mode</span>
              <span className="text-xs font-mono font-normal px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20">
                3 Tailored Questions
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Non-generic technical interview questions grounded directly in the candidate&apos;s actual code choices and architectural gaps.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {questions.map((q, idx) => {
          const isExpanded = expandedIndices.includes(idx);

          return (
            <div
              key={idx}
              className="border border-slate-800/80 rounded-xl overflow-hidden bg-slate-950/50 hover:border-slate-700 transition"
            >
              <button
                onClick={() => toggleExpand(idx)}
                className="w-full text-left p-5 flex items-start justify-between gap-4 focus:outline-none"
              >
                <div className="space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold font-mono px-2 py-0.5 rounded bg-purple-500/20 text-purple-300">
                      Q{idx + 1}
                    </span>
                    <span className="text-xs font-mono text-slate-400">
                      Targeted: <strong className="text-slate-200">{q.targetedSkillOrGap}</strong>
                    </span>
                  </div>
                  <h4 className="text-sm font-semibold text-white leading-snug">
                    {q.question}
                  </h4>
                </div>

                <div className="p-1 rounded-lg text-slate-400 hover:text-white transition">
                  {isExpanded ? (
                    <ChevronUp className="w-5 h-5" />
                  ) : (
                    <ChevronDown className="w-5 h-5" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-5 pb-5 pt-2 border-t border-slate-800/60 space-y-3 bg-slate-900/30">
                  <div className="text-xs text-slate-300 flex items-start space-x-2 bg-slate-950/60 p-3 rounded-lg border border-slate-800/80">
                    <Code2 className="w-4 h-4 text-purple-400 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-purple-300">Context from Candidate&apos;s Code:</strong>
                      <p className="mt-0.5 text-slate-300">{q.contextFromCandidateCode}</p>
                    </div>
                  </div>

                  <div className="text-xs text-slate-300 flex items-start space-x-2 bg-emerald-950/20 p-3 rounded-lg border border-emerald-900/30">
                    <HelpCircle className="w-4 h-4 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                      <strong className="text-emerald-400">What Good Looks Like:</strong>
                      <p className="mt-0.5 text-slate-200 leading-relaxed">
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
