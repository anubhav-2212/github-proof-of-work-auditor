'use client';

import React, { useMemo, useState } from 'react';
import {
  ExternalLink,
  Search,
  GitCommit,
  FileCode2,
  AlertCircle,
  Wrench,
  MessageSquareText,
} from 'lucide-react';
import {
  STATUS_DISPLAY,
  parseGitHubPermalink,
  type VerifiedSkillMatrixItem,
  type AuditStatus,
  type InterviewQuestion,
  type GapClosingItem,
} from '../types';

interface EvidenceMatrixProps {
  items: VerifiedSkillMatrixItem[];
  interviewQuestions?: InterviewQuestion[];
  gapClosingChecklist?: GapClosingItem[];
}

export function EvidenceMatrix({
  items,
  interviewQuestions = [],
  gapClosingChecklist = [],
}: EvidenceMatrixProps) {
  const [filter, setFilter] = useState<'ALL' | AuditStatus>('ALL');
  const [priorityFilter, setPriorityFilter] = useState<'ALL' | 'MUST_HAVE' | 'NICE_TO_HAVE'>('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSkillName, setSelectedSkillName] = useState<string>(
    items[0]?.skillName || ''
  );

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesFilter = filter === 'ALL' || item.status === filter;
      const matchesPriority =
        priorityFilter === 'ALL' ||
        (priorityFilter === 'MUST_HAVE' && item.isMustHave) ||
        (priorityFilter === 'NICE_TO_HAVE' && !item.isMustHave);
      const matchesSearch =
        item.skillName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.gapOrTradeoff.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesFilter && matchesPriority && matchesSearch;
    });
  }, [items, filter, priorityFilter, searchTerm]);

  const selectedItem =
    filteredItems.find((i) => i.skillName === selectedSkillName) ||
    filteredItems[0] ||
    null;

  const requiredItems = filteredItems.filter((i) => i.isMustHave);
  const preferredItems = filteredItems.filter((i) => !i.isMustHave);

  // Group permalinks by repository for the selected requirement
  const groupedPermalinks = useMemo(() => {
    if (!selectedItem) return [];
    const byRepo = new Map<
      string,
      Array<{ url: string; sha: string; filePath: string; lineAnchor: string }>
    >();

    for (const url of selectedItem.permalinks || []) {
      const parsed = parseGitHubPermalink(url);
      const list = byRepo.get(parsed.repo) || [];
      list.push({
        url,
        sha: parsed.sha,
        filePath: parsed.filePath,
        lineAnchor: parsed.lineAnchor,
      });
      byRepo.set(parsed.repo, list);
    }

    return Array.from(byRepo.entries()).map(([repo, citations]) => ({
      repo,
      citations,
    }));
  }, [selectedItem]);

  // Match any contextual gap-closing item or interview question for the active requirement
  const contextualGap = useMemo(() => {
    if (!selectedItem) return null;
    const key = selectedItem.skillName.toLowerCase();
    return (
      gapClosingChecklist.find(
        (g) =>
          g.skillName.toLowerCase() === key ||
          g.skillName.toLowerCase().includes(key) ||
          key.includes(g.skillName.toLowerCase())
      ) || null
    );
  }, [selectedItem, gapClosingChecklist]);

  const contextualQuestion = useMemo(() => {
    if (!selectedItem) return null;
    const key = selectedItem.skillName.toLowerCase();
    return (
      interviewQuestions.find(
        (q) =>
          q.targetedSkillOrGap.toLowerCase().includes(key) ||
          q.question.toLowerCase().includes(key)
      ) || null
    );
  }, [selectedItem, interviewQuestions]);

  const renderRequirementRow = (item: VerifiedSkillMatrixItem) => {
    const isSelected = selectedItem?.skillName === item.skillName;
    const meta = STATUS_DISPLAY[item.status];

    return (
      <button
        key={item.skillName}
        type="button"
        onClick={() => setSelectedSkillName(item.skillName)}
        className={`w-full text-left px-4 py-3.5 border-b border-zinc-100 dark:border-zinc-800/80 transition flex items-center justify-between gap-3 ${
          isSelected
            ? 'bg-blue-50/70 dark:bg-blue-950/30 border-l-2 border-l-blue-600 dark:border-l-blue-500'
            : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40 border-l-2 border-l-transparent'
        }`}
      >
        <div className="min-w-0">
          <p
            className={`text-sm truncate ${
              isSelected
                ? 'font-semibold text-zinc-950 dark:text-white'
                : 'font-medium text-zinc-800 dark:text-zinc-200'
            }`}
          >
            {item.skillName}
          </p>
          <p className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400 mt-0.5 truncate">
            {item.category}
            {item.permalinks.length > 0 && ` · ${item.permalinks.length} citation${item.permalinks.length > 1 ? 's' : ''}`}
          </p>
        </div>

        <span
          className={`shrink-0 inline-flex items-center space-x-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full border ${meta.pillClass}`}
        >
          <span className={`w-1.5 h-1.5 rounded-full ${meta.dotClass}`} />
          <span>{meta.shortLabel}</span>
        </span>
      </button>
    );
  };

  return (
    <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-xl overflow-hidden">
      {/* Split-Screen Top Toolbar */}
      <div className="px-4 sm:px-5 py-3.5 border-b border-zinc-200 dark:border-zinc-800 bg-[#F9FAFB] dark:bg-zinc-950/60 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'ALL', label: `All (${items.length})` },
                {
                  key: 'VERIFIED',
                  label: `Supported (${items.filter((i) => i.status === 'VERIFIED').length})`,
                },
                {
                  key: 'PARTIAL',
                  label: `Partial (${items.filter((i) => i.status === 'PARTIAL').length})`,
                },
                {
                  key: 'UNVERIFIED',
                  label: `Not found (${items.filter((i) => i.status === 'UNVERIFIED').length})`,
                },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition ${
                  filter === tab.key
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">|</span>

          <div className="flex items-center gap-1">
            {(
              [
                { key: 'ALL', label: 'All Priority' },
                { key: 'MUST_HAVE', label: 'Must-Have' },
                { key: 'NICE_TO_HAVE', label: 'Nice-to-Have' },
              ] as const
            ).map((pTab) => (
              <button
                key={pTab.key}
                type="button"
                onClick={() => setPriorityFilter(pTab.key)}
                className={`px-2 py-1 rounded-md text-[11px] font-medium transition ${
                  priorityFilter === pTab.key
                    ? 'bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:border-blue-800'
                    : 'text-zinc-500 dark:text-zinc-400 hover:bg-zinc-200/60 dark:hover:bg-zinc-800 border border-transparent'
                }`}
              >
                {pTab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative w-full md:w-64">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Filter requirements…"
            className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-zinc-800 dark:text-zinc-200 placeholder-zinc-400 focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 transition"
          />
        </div>
      </div>

      {/* Split-Screen Body: Left Requirements | Right Evidence */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[460px]">
        {/* LEFT PANE: Job Requirements */}
        <div className="lg:col-span-5 xl:col-span-4 border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800 max-h-[540px] overflow-y-auto">
          {filteredItems.length === 0 ? (
            <div className="p-8 text-center text-xs text-zinc-500">
              No requirements match your current filter.
            </div>
          ) : (
            <>
              {requiredItems.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50/80 dark:bg-zinc-950/40 border-b border-zinc-100 dark:border-zinc-800">
                    Must-Have / Required ({requiredItems.length})
                  </div>
                  {requiredItems.map(renderRequirementRow)}
                </div>
              )}

              {preferredItems.length > 0 && (
                <div>
                  <div className="px-4 py-2 text-[11px] font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400 bg-zinc-50/80 dark:bg-zinc-950/40 border-b border-zinc-100 dark:border-zinc-800">
                    Nice-to-Have / Preferred ({preferredItems.length})
                  </div>
                  {preferredItems.map(renderRequirementRow)}
                </div>
              )}
            </>
          )}
        </div>

        {/* RIGHT PANE: Matching GitHub Evidence */}
        <div className="lg:col-span-7 xl:col-span-8 p-6 sm:p-8 bg-white dark:bg-zinc-900 flex flex-col justify-between">
          {!selectedItem ? (
            <div className="flex-1 flex items-center justify-center text-sm text-zinc-400">
              Select a job requirement on the left to inspect matching GitHub evidence.
            </div>
          ) : (
            <div className="space-y-6">
              {/* Requirement Detail Header */}
              <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-zinc-100 dark:border-zinc-800">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
                      {selectedItem.skillName}
                    </h2>
                    <span
                      className={`inline-flex items-center space-x-1.5 text-xs font-medium px-2.5 py-0.5 rounded-full border ${
                        STATUS_DISPLAY[selectedItem.status].pillClass
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          STATUS_DISPLAY[selectedItem.status].dotClass
                        }`}
                      />
                      <span>{STATUS_DISPLAY[selectedItem.status].label}</span>
                    </span>
                  </div>

                  <div className="flex items-center space-x-2 text-xs text-zinc-500 dark:text-zinc-400">
                    <span className="font-mono">{selectedItem.category}</span>
                    <span>•</span>
                    <span className="font-medium text-zinc-700 dark:text-zinc-300">
                      {selectedItem.isMustHave ? 'Must-Have (Required)' : 'Nice-to-Have (Preferred)'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Matching Repositories & Verified Code Citations */}
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Matching GitHub Contributions
                </h3>

                {groupedPermalinks.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-950/40 p-5 text-xs text-zinc-500 dark:text-zinc-400">
                    No verified code citations were found across the candidate&apos;s audited repositories for{' '}
                    <strong className="text-zinc-700 dark:text-zinc-300">
                      {selectedItem.skillName}
                    </strong>
                    .
                  </div>
                ) : (
                  <div className="space-y-3">
                    {groupedPermalinks.map((group) => (
                      <div
                        key={group.repo}
                        className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-950/50 p-4 space-y-2.5"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
                            {group.repo}
                          </span>
                          <span className="text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                            {group.citations.length} verified link{group.citations.length > 1 ? 's' : ''}
                          </span>
                        </div>

                        <div className="space-y-1.5">
                          {group.citations.map((cit, cIdx) => (
                            <a
                              key={cIdx}
                              href={cit.url}
                              target="_blank"
                              rel="noreferrer"
                              className="flex items-center justify-between gap-3 px-3 py-2 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 hover:border-blue-500 dark:hover:border-blue-500 transition group"
                            >
                              <div className="flex items-center space-x-2 min-w-0">
                                <FileCode2 className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                                <span className="font-mono text-xs text-zinc-800 dark:text-zinc-200 truncate">
                                  {cit.filePath}
                                  {cit.lineAnchor && (
                                    <span className="text-blue-600 dark:text-blue-400 font-semibold">
                                      {cit.lineAnchor}
                                    </span>
                                  )}
                                </span>
                              </div>

                              <div className="flex items-center space-x-2 shrink-0">
                                {cit.sha && (
                                  <span className="inline-flex items-center space-x-1 text-[11px] font-mono text-zinc-500 dark:text-zinc-400">
                                    <GitCommit className="w-3 h-3" />
                                    <span>{cit.sha}</span>
                                  </span>
                                )}
                                <ExternalLink className="w-3.5 h-3.5 text-zinc-400 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition" />
                              </div>
                            </a>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Engineering Critique / Observations */}
              <div className="space-y-2">
                <h3 className="text-xs font-mono uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  Review Notes &amp; Depth Critique
                </h3>
                <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-950/50 p-4 flex items-start space-x-2.5 text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed">
                  <AlertCircle className="w-4 h-4 text-zinc-400 mt-0.5 shrink-0" />
                  <p>{selectedItem.gapOrTradeoff}</p>
                </div>
              </div>

              {/* Contextual Gap-Closing or Interview Probe (if applicable) */}
              {(contextualGap || contextualQuestion) && (
                <div className="grid grid-cols-1 gap-3 pt-2">
                  {contextualQuestion && (
                    <div className="rounded-lg border border-blue-200/80 dark:border-blue-900/50 bg-blue-50/40 dark:bg-blue-950/20 p-4 space-y-1.5">
                      <div className="flex items-center space-x-1.5 text-xs font-medium text-blue-700 dark:text-blue-400">
                        <MessageSquareText className="w-3.5 h-3.5" />
                        <span>Suggested Interview Question</span>
                      </div>
                      <p className="text-xs text-zinc-800 dark:text-zinc-200 leading-relaxed">
                        {contextualQuestion.question}
                      </p>
                    </div>
                  )}

                  {contextualGap && (
                    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-4 space-y-1.5">
                      <div className="flex items-center space-x-1.5 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                        <Wrench className="w-3.5 h-3.5 text-zinc-500" />
                        <span>How to Strengthen This ({contextualGap.suggestedRepoOrPattern})</span>
                      </div>
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed">
                        {contextualGap.recommendedAction} —{' '}
                        <span className="text-zinc-800 dark:text-zinc-200">
                          {contextualGap.expectedProof}
                        </span>
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
