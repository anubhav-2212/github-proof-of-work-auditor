import React from 'react';
import Link from 'next/link';
import { ShieldCheck, ArrowLeft } from 'lucide-react';
import { ReportHeader } from '@/components/ReportHeader';
import { EvidenceMatrix } from '@/components/EvidenceMatrix';
import { InterviewQuestions } from '@/components/InterviewQuestions';
import { GapClosingChecklist } from '@/components/GapClosingChecklist';
import type { AuditReport } from '@/types';

// Demo report loaded when viewing /report/:id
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
    architectureMaturity: 'Strong separation of concerns across workers, models, and controllers.',
    productionReadiness: 'Development and MVP-ready; requires automated testing and structured logging.',
  },
  evidenceMatrix: [
    {
      skillName: 'AI Implementation',
      category: 'domain_knowledge',
      isMustHave: true,
      status: 'VERIFIED',
      confidenceScore: 90,
      gapOrTradeoff: 'Logic is encapsulated in workers but lacks centralized error handling for LLM API failures.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/src/models/Source.models.js#L37-L46',
        'https://github.com/anubhav-2212/Interview-AI/blob/2fdaf318c20dd178855adb00a0e3534e7a600203/server/controllers/interview.controller.js#L10-L17',
      ],
    },
    {
      skillName: 'Workflow Automation',
      category: 'system_design',
      isMustHave: true,
      status: 'VERIFIED',
      confidenceScore: 95,
      gapOrTradeoff: 'Asynchronous task queue implemented with BullMQ and Redis connection pools.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/src/workers/document-processing.worker.js#L9-L14',
      ],
    },
    {
      skillName: 'API Integration',
      category: 'system_design',
      isMustHave: true,
      status: 'VERIFIED',
      confidenceScore: 95,
      gapOrTradeoff: 'RESTful API endpoints routing controllers and MongoDB operations.',
      permalinks: [
        'https://github.com/anubhav-2212/KnowledgeGPT/blob/894b9216542158363bd3ac67c0cd4dc73e079b3e/server/server.js#L42-L43',
        'https://github.com/anubhav-2212/Interview-AI/blob/2fdaf318c20dd178855adb00a0e3534e7a600203/server/index.js#L25-L29',
      ],
    },
    {
      skillName: 'Automated Testing',
      category: 'testing_and_ci',
      isMustHave: false,
      status: 'UNVERIFIED',
      confidenceScore: 0,
      gapOrTradeoff: 'No test files (.test.js, .spec.js) or testing frameworks found in repository tree.',
      permalinks: [],
    },
  ],
  interviewQuestions: [
    {
      question:
        'In KnowledgeGPT, you use BullMQ for document processing. If a worker crashes mid-process due to an LLM timeout, how do you ensure the job is retried without duplicating chunks in MongoDB?',
      targetedSkillOrGap: 'Distributed Systems - Reliability & Idempotency',
      contextFromCandidateCode: 'KnowledgeGPT/server/src/workers/document-processing.worker.js',
      whatGoodLooksLike:
        'Discussion of BullMQ retry strategies, visibility timeouts, and idempotent database writes.',
    },
    {
      question:
        'Your Mongoose schemas are well-structured, but as the user base grows, queries on user IDs will slow down. How would you identify bottlenecks using MongoDB explain plans and implement compound indexes?',
      targetedSkillOrGap: 'Database Performance & Scalability',
      contextFromCandidateCode: 'KnowledgeGPT/server/src/models/User.models.js',
      whatGoodLooksLike:
        'Mention of MongoDB explain plans, compound indexes, and the trade-off between read performance and write latency.',
    },
    {
      question:
        'You have a secure: false cookie configuration in your auth controller. In a real-world deployment, what specific infrastructure changes are needed to move to secure: true?',
      targetedSkillOrGap: 'Security & DevOps',
      contextFromCandidateCode: 'Interview-AI/server/controllers/auth.controller.js',
      whatGoodLooksLike:
        'Understanding of HTTPS/TLS termination, environment variables, and the role of proxies or load balancers.',
    },
  ],
  gapClosingChecklist: [
    {
      skillName: 'Automated Testing',
      currentStatus: 'UNVERIFIED',
      recommendedAction: 'Implement Jest/Supertest for API endpoints.',
      suggestedRepoOrPattern: 'Interview-AI',
      expectedProof: 'Add a /tests directory with at least 3 integration tests covering auth and interview submission.',
    },
    {
      skillName: 'API Documentation',
      currentStatus: 'UNVERIFIED',
      recommendedAction: 'Integrate Swagger/OpenAPI with swagger-ui-express.',
      suggestedRepoOrPattern: 'KnowledgeGPT',
      expectedProof: 'Add a swagger.yaml file and a route to serve the documentation UI.',
    },
    {
      skillName: 'Database Optimization',
      currentStatus: 'PARTIAL',
      recommendedAction: 'Add compound indexes to frequently queried fields.',
      suggestedRepoOrPattern: 'KnowledgeGPT',
      expectedProof: 'Update Mongoose schemas to include { index: true } on reference fields.',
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
    <div className="space-y-8 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="inline-flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-white transition px-3 py-1.5 rounded-lg border border-slate-800 bg-slate-900/50"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Auditor</span>
        </Link>

        <span className="text-xs font-mono text-slate-500">Report ID: {id}</span>
      </div>

      <ReportHeader report={DEMO_REPORT} />
      <EvidenceMatrix items={DEMO_REPORT.evidenceMatrix} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <InterviewQuestions questions={DEMO_REPORT.interviewQuestions} />
        <GapClosingChecklist checklist={DEMO_REPORT.gapClosingChecklist} />
      </div>
    </div>
  );
}
