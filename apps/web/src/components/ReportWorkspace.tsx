'use client';

import React, { useState } from 'react';
import { Columns2, MessageSquareText, Wrench } from 'lucide-react';
import { ReportHeader } from './ReportHeader';
import { EvidenceMatrix } from './EvidenceMatrix';
import { InterviewQuestions } from './InterviewQuestions';
import { GapClosingChecklist } from './GapClosingChecklist';
import type { AuditReport } from '../types';

interface ReportWorkspaceProps {
  report: AuditReport;
  initialTab?: 'review' | 'questions' | 'gaps';
}

export function ReportWorkspace({
  report,
  initialTab = 'review',
}: ReportWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'review' | 'questions' | 'gaps'>(initialTab);

  const tabs = [
    {
      id: 'review' as const,
      label: 'Match Review',
      icon: Columns2,
      count: report.evidenceMatrix.length,
    },
    {
      id: 'questions' as const,
      label: 'Interview Questions',
      icon: MessageSquareText,
      count: report.interviewQuestions.length,
    },
    {
      id: 'gaps' as const,
      label: 'Gap-Closing Plan',
      icon: Wrench,
      count: report.gapClosingChecklist.length,
    },
  ];

  return (
    <div className="space-y-5">
      <ReportHeader report={report} />

      {/* Clean Tab Strip */}
      <div className="flex items-center space-x-1 border-b border-zinc-200 dark:border-zinc-800 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center space-x-2 px-4 py-2.5 text-xs font-medium border-b-2 transition whitespace-nowrap ${
                isActive
                  ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                  : 'border-transparent text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span
                className={`text-[11px] font-mono px-1.5 py-0.2 rounded ${
                  isActive
                    ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300'
                    : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      {activeTab === 'review' && (
        <EvidenceMatrix
          items={report.evidenceMatrix}
          interviewQuestions={report.interviewQuestions}
          gapClosingChecklist={report.gapClosingChecklist}
        />
      )}

      {activeTab === 'questions' && (
        <InterviewQuestions questions={report.interviewQuestions} />
      )}

      {activeTab === 'gaps' && (
        <GapClosingChecklist checklist={report.gapClosingChecklist} />
      )}
    </div>
  );
}
