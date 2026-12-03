'use client';

import React, { useState } from 'react';
import { Copy, Check, Share2, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import { STATUS_DISPLAY, type AuditReport } from '../types';

interface ReportHeaderProps {
  report: AuditReport;
}

export function ReportHeader({ report }: ReportHeaderProps) {
  const [copiedMd, setCopiedMd] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [showSummary, setShowSummary] = useState(false);

  const supportedCount = report.evidenceMatrix.filter((i) => i.status === 'VERIFIED').length;
  const partialCount = report.evidenceMatrix.filter((i) => i.status === 'PARTIAL').length;
  const notFoundCount = report.evidenceMatrix.filter((i) => i.status === 'UNVERIFIED').length;

  const handleCopyMarkdown = () => {
    let md = `# CodeVouch Proof-of-Work Review: @${report.candidateUsername}\n`;
    md += `- **Target Role:** ${report.targetRole} (${report.experienceLevelRequired})\n`;
    md += `- **Job Match Score:** **${report.overallMatchScore}/100** (${report.seniorityFit.replace(/_/g, ' ')})\n`;
    md += `- **Summary:** ${supportedCount} Supported · ${partialCount} Partial evidence · ${notFoundCount} Not found\n\n`;
    md += `## Executive Summary\n${report.executiveSummary}\n\n`;
    md += `## Evidence Matrix\n| Status | Priority | Requirement | Category | Citations |\n| :--- | :--- | :--- | :--- | :--- |\n`;

    for (const item of report.evidenceMatrix) {
      const label = STATUS_DISPLAY[item.status].label;
      const priority = item.isMustHave ? 'Must-Have' : 'Nice-to-Have';
      const links = item.permalinks.map((p) => `[Inspect](${p})`).join(', ') || 'None';
      md += `| ${label} | ${priority} | **${item.skillName}** | ${item.category} | ${links} |\n`;
    }

    navigator.clipboard.writeText(md);
    setCopiedMd(true);
    setTimeout(() => setCopiedMd(false), 2000);
  };

  const scoreBadgeClass =
    report.overallMatchScore >= 75
      ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800/70'
      : report.overallMatchScore >= 50
      ? 'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800/70'
      : 'bg-zinc-100 text-zinc-800 border-zinc-200 dark:bg-zinc-800 dark:text-zinc-200 dark:border-zinc-700';

  const handleShareLink = () => {
    const shareUrl = `${window.location.origin}/report/${encodeURIComponent(report.candidateUsername)}`;
    navigator.clipboard.writeText(shareUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl p-5 sm:p-6">
      {/* Slim Top Context Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`https://github.com/${report.candidateUsername}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center space-x-1 font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline"
            >
              <span>@{report.candidateUsername}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <span className="text-zinc-300 dark:text-zinc-700">/</span>
            <h1 className="text-base sm:text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {report.targetRole}
            </h1>
            <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400 border border-zinc-200 dark:border-zinc-700 px-2 py-0.5 rounded">
              {report.experienceLevelRequired}
            </span>
          </div>

          {/* Plain-English Tally Strip */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
            <span className="inline-flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
              <span>
                <strong className="text-zinc-900 dark:text-zinc-100 font-medium">{supportedCount}</strong> Supported
              </span>
            </span>
            <span className="inline-flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-500 dark:bg-amber-400" />
              <span>
                <strong className="text-zinc-900 dark:text-zinc-100 font-medium">{partialCount}</strong> Partial evidence
              </span>
            </span>
            <span className="inline-flex items-center space-x-1.5">
              <span className="w-2 h-2 rounded-full bg-zinc-400 dark:bg-zinc-500" />
              <span>
                <strong className="text-zinc-900 dark:text-zinc-100 font-medium">{notFoundCount}</strong> Not found
              </span>
            </span>
            <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">•</span>
            <span>
              Tests:{' '}
              <strong
                className={
                  report.qualitySignals.testSuitePresence
                    ? 'text-emerald-700 dark:text-emerald-400 font-medium'
                    : 'text-zinc-700 dark:text-zinc-300 font-medium'
                }
              >
                {report.qualitySignals.testSuitePresence ? 'Detected' : 'None found'}
              </strong>
            </span>
          </div>
        </div>

        {/* Actions & Score */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            title="Deterministic score: Must-Haves (70 pts) + Nice-to-Haves (20 pts) + Engineering Quality (10 pts)"
            className={`inline-flex items-baseline space-x-1 px-3 py-1.5 rounded-lg border text-xs font-mono ${scoreBadgeClass}`}
          >
            <span className="font-bold text-sm">{report.overallMatchScore}</span>
            <span className="opacity-70">/100</span>
            <span className="ml-1 font-sans font-medium text-[11px] opacity-85">Match</span>
          </div>

          <button
            type="button"
            onClick={() => setShowSummary((prev) => !prev)}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-zinc-50 dark:bg-zinc-800/60 hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition"
          >
            <span>{showSummary ? 'Hide Summary' : 'Summary & Signals'}</span>
            {showSummary ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-700 dark:text-zinc-300 bg-white dark:bg-zinc-900 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 transition"
          >
            {copiedLink ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" />
                <span className="text-emerald-700 dark:text-emerald-400">Link Copied</span>
              </>
            ) : (
              <>
                <Share2 className="w-3.5 h-3.5 text-zinc-500" />
                <span>Share Link</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 transition"
          >
            {copiedMd ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>Copied Markdown</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" />
                <span>Copy as Markdown</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Expandable Executive Summary & Quality Signals */}
      {showSummary && (
        <div className="mt-5 pt-5 border-t border-zinc-200 dark:border-zinc-800 space-y-5">
          <div>
            <h2 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-2">
              Executive Summary
            </h2>
            <p className="text-sm text-zinc-700 dark:text-zinc-300 leading-relaxed max-w-4xl">
              {report.executiveSummary}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border border-zinc-200 dark:border-zinc-800 rounded-lg divide-y sm:divide-y-0 sm:divide-x divide-zinc-200 dark:divide-zinc-800 bg-[#FAFAFA] dark:bg-zinc-950">
            <div className="p-3.5 space-y-1">
              <span className="text-[11px] font-mono uppercase text-zinc-500 dark:text-zinc-400">
                Test Suite
              </span>
              <p className="text-xs font-medium text-zinc-900 dark:text-zinc-100">
                {report.qualitySignals.testSuitePresence ? 'Automated tests found' : 'No automated tests found'}
              </p>
            </div>
            <div className="p-3.5 space-y-1">
              <span className="text-[11px] font-mono uppercase text-zinc-500 dark:text-zinc-400">
                Commit Discipline
              </span>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {report.qualitySignals.commitDiscipline}
              </p>
            </div>
            <div className="p-3.5 space-y-1">
              <span className="text-[11px] font-mono uppercase text-zinc-500 dark:text-zinc-400">
                Architecture
              </span>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {report.qualitySignals.architectureMaturity}
              </p>
            </div>
            <div className="p-3.5 space-y-1">
              <span className="text-[11px] font-mono uppercase text-zinc-500 dark:text-zinc-400">
                Production Readiness
              </span>
              <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                {report.qualitySignals.productionReadiness}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
