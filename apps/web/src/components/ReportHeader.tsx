'use client';

import React, { useState } from 'react';
import { Copy, Check, Award, AlertCircle, Github } from 'lucide-react';
import type { AuditReport } from '../types';

interface ReportHeaderProps {
  report: AuditReport;
}

export function ReportHeader({ report }: ReportHeaderProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyMarkdown = () => {
    let md = `# Proof-of-Work Audit Report: @${report.candidateUsername}\n`;
    md += `- **Role:** ${report.targetRole} (${report.experienceLevelRequired})\n`;
    md += `- **Score:** ${report.overallMatchScore}/100 (${report.seniorityFit})\n\n`;
    md += `## Executive Summary\n${report.executiveSummary}\n\n`;
    md += `## Verified Evidence Matrix\n| Status | Skill | Category | Confidence | Permalinks |\n| :--- | :--- | :--- | :--- | :--- |\n`;

    for (const item of report.evidenceMatrix) {
      const links = item.permalinks.map((p) => `[Inspect](${p})`).join(', ') || 'None';
      md += `| ${item.status} | **${item.skillName}** | ${item.category} | ${item.confidenceScore}% | ${links} |\n`;
    }

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getScoreColor = (score: number) => {
    if (score >= 75) return 'text-emerald-400 border-emerald-500/30 bg-emerald-950/20';
    if (score >= 50) return 'text-amber-400 border-amber-500/30 bg-amber-950/20';
    return 'text-rose-400 border-rose-500/30 bg-rose-950/20';
  };

  return (
    <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 md:p-8 shadow-2xl backdrop-blur-md">
      {/* Top Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-slate-800">
        <div className="space-y-2">
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl md:text-3xl font-extrabold text-white">
              Proof-of-Work Report Card
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
              Verified
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-400">
            <a
              href={`https://github.com/${report.candidateUsername}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center space-x-1.5 text-indigo-400 hover:text-indigo-300 font-semibold"
            >
              <Github className="w-4 h-4" />
              <span>@{report.candidateUsername}</span>
            </a>
            <span>•</span>
            <span className="text-slate-200 font-medium">{report.targetRole}</span>
            <span>•</span>
            <span className="text-xs font-mono text-slate-400">
              Seniority: <strong className="text-slate-300">{report.experienceLevelRequired}</strong>
            </span>
          </div>
        </div>

        {/* Action Button & Overall Score Badge */}
        <div className="flex items-center space-x-4">
          <button
            onClick={handleCopyMarkdown}
            className="flex items-center space-x-2 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition shadow-sm"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied as Markdown</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5 text-slate-400" />
                <span>Copy for Notion / Greenhouse</span>
              </>
            )}
          </button>

          <div className={`px-4 py-2.5 rounded-2xl border flex flex-col items-center justify-center ${getScoreColor(report.overallMatchScore)}`}>
            <span className="text-2xl font-black font-mono leading-none">
              {report.overallMatchScore}
              <span className="text-xs font-normal text-slate-400">/100</span>
            </span>
            <span className="text-[10px] font-mono uppercase tracking-wider mt-1 font-bold">
              {report.seniorityFit.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div className="py-6 border-b border-slate-800">
        <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-2 font-bold">
          Executive Summary
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">
          {report.executiveSummary}
        </p>
      </div>

      {/* Engineering Quality Signals Grid */}
      <div className="pt-6">
        <h3 className="text-xs font-mono uppercase text-slate-400 tracking-wider mb-3 font-bold">
          Engineering Quality Signals
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Test Suite Presence</span>
            <p className="text-xs font-semibold text-white flex items-center space-x-1.5">
              {report.qualitySignals.testSuitePresence ? (
                <span className="text-emerald-400">✅ Automated Tests Present</span>
              ) : (
                <span className="text-rose-400">❌ None Found</span>
              )}
            </p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Commit Discipline</span>
            <p className="text-xs font-medium text-slate-200 line-clamp-2">
              {report.qualitySignals.commitDiscipline}
            </p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Architecture Maturity</span>
            <p className="text-xs font-medium text-slate-200 line-clamp-2">
              {report.qualitySignals.architectureMaturity}
            </p>
          </div>

          <div className="bg-slate-950/60 border border-slate-800/80 rounded-xl p-3.5 space-y-1">
            <span className="text-xs text-slate-400 font-medium">Production Readiness</span>
            <p className="text-xs font-medium text-slate-200 line-clamp-2">
              {report.qualitySignals.productionReadiness}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
