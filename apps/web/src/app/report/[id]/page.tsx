import React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { ReportWorkspace } from '@/components/ReportWorkspace';
import type { AuditReport } from '@/types';

const DEMO_REPORT: AuditReport = {
  candidateUsername: 'anubhav-2212',
  targetRole: "Founder's Office Intern (AI & Automations)",
  experienceLevelRequired: 'Intern',
  overallMatchScore: 78,
  seniorityFit: 'STRONG_MATCH',
  executiveSummary:
    "Anubhav demonstrates strong technical aptitude for an intern-level role, particularly in building scalable backend architectures using Node.js, BullMQ, and Mongoose. His ability to structure complex workflows for AI-driven applications shows a high degree of maturity for an MVP-focused developer. He is well-positioned to contribute immediately to technical prototyping and automation tasks.",
  qualitySignals: {
    testSuitePresence: false,
    commitDiscipline: 'Consistent commit frequency with verified owner contributions.',
    architectureMaturity: 'Clear separation of concerns across workers, models, and controllers.',
    productionReadiness: 'MVP-ready; requires automated testing and structured logging.',
  },
  evidenceMatrix: [
    {
      skillName: 'API Integration',
      category: 'system_design',
      isMustHave: true,
      status: 'VERIFIED',
      confidenceScore: 95,
      gapOrTradeoff:
        'RESTful API endpoints routing controllers and MongoDB operations cleanly; missing OpenAPI docs and rate-limiting middleware.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/server.js#L42-L43',
        'https://github.com/anubhav-2212/Interview-AI/blob/2fdaf318c20dd178855adb00a0e3534e7a600203/server/index.js#L25-L29',
      ],
    },
    {
      skillName: 'Workflow Automation',
      category: 'system_design',
      isMustHave: true,
      status: 'VERIFIED',
      confidenceScore: 95,
      gapOrTradeoff:
        'Asynchronous task queue implemented with BullMQ and Redis connection pools; could add dead-letter queue handling for failed jobs.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/src/workers/document-processing.worker.js#L9-L14',
      ],
    },
    {
      skillName: 'AI Implementation',
      category: 'domain_knowledge',
      isMustHave: true,
      status: 'VERIFIED',
      confidenceScore: 90,
      gapOrTradeoff:
        'Document ingestion and interview evaluation logic encapsulated in workers/controllers; lacks centralized retry/backoff handling for LLM API errors.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/src/models/Source.models.js#L37-L46',
        'https://github.com/anubhav-2212/Interview-AI/blob/2fdaf318c20dd178855adb00a0e3534e7a600203/server/controllers/interview.controller.js#L10-L17',
      ],
    },
    {
      skillName: 'Database Optimization',
      category: 'database',
      isMustHave: false,
      status: 'PARTIAL',
      confidenceScore: 55,
      gapOrTradeoff:
        'Mongoose schemas model relationships cleanly, but lack explicit compound indexes on frequently queried user/source references.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/src/models/User.models.js#L20-L26',
      ],
    },
    {
      skillName: 'Automated Testing',
      category: 'testing_and_ci',
      isMustHave: false,
      status: 'UNVERIFIED',
      confidenceScore: 0,
      gapOrTradeoff:
        'No test files (.test.js, .spec.js) or CI test workflows found across the audited repositories.',
      permalinks: [],
    },
  ],
  interviewQuestions: [
    {
      question:
        'In KnowledgeGPT, you use BullMQ for document processing. If a worker crashes mid-process due to an LLM timeout, how do you ensure the job is retried without duplicating chunks in MongoDB?',
      targetedSkillOrGap: 'Workflow Automation — Reliability & Idempotency',
      contextFromCandidateCode: 'KnowledgeGPT/server/src/workers/document-processing.worker.js',
      whatGoodLooksLike:
        'Discussion of BullMQ retry strategies, visibility timeouts, and idempotent database writes.',
    },
    {
      question:
        'Your Mongoose schemas are well-structured, but as the user base grows, queries on user IDs will slow down. How would you identify bottlenecks using MongoDB explain plans and implement compound indexes?',
      targetedSkillOrGap: 'Database Optimization & Scalability',
      contextFromCandidateCode: 'KnowledgeGPT/server/src/models/User.models.js',
      whatGoodLooksLike:
        'Mention of MongoDB explain plans, compound indexes, and the trade-off between read performance and write latency.',
    },
    {
      question:
        'You have a secure: false cookie configuration in your auth controller. In a real-world deployment, what specific infrastructure changes are needed to move to secure: true?',
      targetedSkillOrGap: 'API Integration — Security & DevOps',
      contextFromCandidateCode: 'Interview-AI/server/controllers/auth.controller.js',
      whatGoodLooksLike:
        'Understanding of HTTPS/TLS termination, environment variables, and the role of reverse proxies or load balancers.',
    },
  ],
  gapClosingChecklist: [
    {
      skillName: 'Automated Testing',
      currentStatus: 'UNVERIFIED',
      recommendedAction: 'Implement Jest/Supertest for API endpoints.',
      suggestedRepoOrPattern: 'Interview-AI',
      expectedProof:
        'Add a /tests directory with at least 3 integration tests covering auth and interview submission.',
    },
    {
      skillName: 'Database Optimization',
      currentStatus: 'PARTIAL',
      recommendedAction: 'Add compound indexes to frequently queried fields.',
      suggestedRepoOrPattern: 'KnowledgeGPT',
      expectedProof:
        'Update Mongoose schemas to include { index: true } on user and source reference fields.',
    },
    {
      skillName: 'API Integration',
      currentStatus: 'VERIFIED',
      recommendedAction: 'Integrate Swagger/OpenAPI with swagger-ui-express.',
      suggestedRepoOrPattern: 'KnowledgeGPT',
      expectedProof: 'Add a swagger.yaml file and a /api-docs route serving endpoint schemas.',
    },
  ],
};

export default async function ReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center space-x-1.5 text-xs font-medium text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-100 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Auditor</span>
        </Link>

        <span className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
          Report ID: {id}
        </span>
      </div>

      <ReportWorkspace report={DEMO_REPORT} />
    </div>
  );
}
