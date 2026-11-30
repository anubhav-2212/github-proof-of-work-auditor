'use client';

import React, { useState } from 'react';
import { ExternalLink, CheckCircle2, AlertTriangle, XCircle, Search } from 'lucide-react';
import type { VerifiedSkillMatrixItem, AuditStatus } from '../types';

interface EvidenceMatrixProps {
  items: VerifiedSkillMatrixItem[];
}

export function EvidenceMatrix({ items }: EvidenceMatrixProps) {
  const [filter, setFilter] = useState<'ALL' | AuditStatus>('ALL');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = items.filter((item) => {
    const matchesFilter = filter === 'ALL' || item.status === filter;
    const matchesSearch =
      item.skillName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.gapOrTradeoff.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const verifiedCount = items.filter((i) => i.status === 'VERIFIED').length;
  const partialCount = items.filter((i) => i.status === 'PARTIAL').length;
  const unverifiedCount = items.filter((i) => i.status === 'UNVERIFIED').length;

  return (
    <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-5 mb-6">
        <div>
          <h3 className="text-lg font-bold text-white flex items-center space-x-2">
            <span>Verified Code Evidence Matrix</span>
            <span className="text-xs font-mono font-normal px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
              {items.length} Requirements
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Every verified claim is backed by an immutable commit-SHA permalink checked against GitHub&apos;s git tree.
          </p>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition ${
              filter === 'ALL'
                ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/30'
                : 'bg-slate-800/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            All ({items.length})
          </button>
          <button
            onClick={() => setFilter('VERIFIED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center space-x-1.5 ${
              filter === 'VERIFIED'
                ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-500/30'
                : 'bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950/70 border border-emerald-900/50'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Verified ({verifiedCount})</span>
          </button>
          <button
            onClick={() => setFilter('PARTIAL')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center space-x-1.5 ${
              filter === 'PARTIAL'
                ? 'bg-amber-600 text-white shadow-sm shadow-amber-500/30'
                : 'bg-amber-950/40 text-amber-400 hover:bg-amber-950/70 border border-amber-900/50'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Partial ({partialCount})</span>
          </button>
          <button
            onClick={() => setFilter('UNVERIFIED')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition flex items-center space-x-1.5 ${
              filter === 'UNVERIFIED'
                ? 'bg-slate-700 text-white shadow-sm'
                : 'bg-slate-800/60 text-slate-400 hover:bg-slate-800 border border-slate-700/50'
            }`}
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Unverified ({unverifiedCount})</span>
          </button>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative mb-6">
        <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder="Filter by skill, category, or critique..."
          className="w-full bg-slate-950/80 border border-slate-800 rounded-xl pl-10 pr-4 py-2 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
        />
      </div>

      {/* Grid of Evidence Cards */}
      <div className="space-y-4">
        {filteredItems.map((item, idx) => {
          const isVerified = item.status === 'VERIFIED';
          const isPartial = item.status === 'PARTIAL';

          return (
            <div
              key={idx}
              className={`border rounded-xl p-5 transition duration-200 ${
                isVerified
                  ? 'border-emerald-500/30 bg-emerald-950/10 hover:border-emerald-500/50'
                  : isPartial
                  ? 'border-amber-500/30 bg-amber-950/10 hover:border-amber-500/50'
                  : 'border-slate-800/80 bg-slate-950/40 hover:border-slate-700'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                <div className="flex items-center space-x-3">
                  {isVerified ? (
                    <div className="p-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-emerald-400">
                      <CheckCircle2 className="w-4 h-4" />
                    </div>
                  ) : isPartial ? (
                    <div className="p-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-400">
                      <AlertTriangle className="w-4 h-4" />
                    </div>
                  ) : (
                    <div className="p-1.5 bg-slate-800 border border-slate-700 rounded-lg text-slate-400">
                      <XCircle className="w-4 h-4" />
                    </div>
                  )}

                  <div>
                    <span className="font-bold text-white text-base mr-2">
                      {item.skillName}
                    </span>
                    <span className="text-xs font-mono uppercase px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">
                      {item.category}
                    </span>
                    {item.isMustHave && (
                      <span className="ml-2 text-[10px] font-semibold uppercase px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20">
                        Must-Have
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-xs text-slate-400 font-mono">
                    {item.confidenceScore}% Confidence
                  </span>
                  <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        isVerified
                          ? 'bg-emerald-500'
                          : isPartial
                          ? 'bg-amber-500'
                          : 'bg-slate-600'
                      }`}
                      style={{ width: `${item.confidenceScore}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Architectural Critique / Gap */}
              <p className="text-xs text-slate-300 mb-3 bg-slate-950/40 p-3 rounded-lg border border-slate-800/60 leading-relaxed">
                <span className="font-semibold text-slate-400 mr-1">Audit Findings:</span>
                {item.gapOrTradeoff}
              </p>

              {/* Clickable Permalinks */}
              {item.permalinks && item.permalinks.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-medium text-slate-400">Verified Code Citations:</span>
                  {item.permalinks.map((link, lIdx) => {
                    const parsedUrl = new URL(link);
                    const pathSegments = parsedUrl.pathname.split('/');
                    const repoName = pathSegments[2] || 'repo';
                    const fileName = pathSegments.slice(5).join('/') || 'file';
                    const hash = parsedUrl.hash || '';

                    return (
                      <a
                        key={lIdx}
                        href={link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-md text-xs font-mono bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 border border-indigo-500/20 transition group"
                      >
                        <span className="truncate max-w-[240px]">
                          {repoName}: {fileName}{hash}
                        </span>
                        <ExternalLink className="w-3 h-3 group-hover:translate-x-0.5 transition" />
                      </a>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
