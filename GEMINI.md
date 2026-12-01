# Project Context: CodeVouch — GitHub Proof-of-Work & Commit-Depth Auditor

## 1. Product Vision & Target Users
We are building **CodeVouch**, an open-source, evidence-backed **GitHub Proof-of-Work Auditor** that replaces superficial resume keyword matching with verified code citations.

It serves two primary user groups:
1. **Recruiters & Engineering Managers (Hiring Mode):** Input a Job Description (JD) and one or more GitHub usernames. Receive a citation-backed Evidence Matrix (`Verified` | `Partial` | `Unverified`) with clickable commit-SHA permalinks and 3 tailored technical interview questions targeting gaps or architectural trade-offs in the candidate's actual code.
2. **Developers & Job Seekers (Self-Audit & Proof Mode):** Run their own GitHub profile against a target JD to generate a shareable public Proof-of-Work Report Card (`/report/:id`) for cold outreach, plus an actionable Gap-Closing Checklist showing what code, tests, or architectural patterns to build next.

## 2. Monorepo Structure & Tech Stack
- **`apps/api` (Backend):** Node.js, TypeScript, Express, Zod, `@octokit/graphql`, `@octokit/rest`, `@langchain/langgraph` (`StateGraph`, `Send` API), Gemini LLM via `@langchain/google-genai`.
- **`apps/web` (Frontend):** Next.js (App Router), TypeScript, Tailwind CSS, Server-Sent Events (SSE) consumer for real-time audit progress.

Directory layout:
```text
github-pow-auditor/
├── GEMINI.md
├── apps/
│   ├── api/
│   │   └── src/
│   │       ├── index.ts
│   │       ├── config/env.ts
│   │       ├── routes/audit.routes.ts
│   │       ├── services/
│   │       │   ├── github.graphql.ts
│   │       │   ├── github.rest.ts
│   │       │   └── cache.service.ts
│   │       ├── agent/
│   │       │   ├── state.ts
│   │       │   ├── schemas.ts
│   │       │   ├── graph.ts
│   │       │   └── nodes/
│   │       │       ├── parseJd.node.ts
│   │       │       ├── triageRepos.node.ts
│   │       │       ├── auditRepo.node.ts
│   │       │       ├── verifyCitations.node.ts
│   │       │       └── synthesizeReport.node.ts
│   │       └── utils/
│   │           ├── triageRepos.ts
│   │           └── fileFilter.ts
│   └── web/
│       └── src/
│           ├── app/
│           │   ├── page.tsx
│           │   └── report/[id]/page.tsx
│           └── components/
│               ├── LiveProgressFeed.tsx
│               ├── EvidenceMatrix.tsx
│               └── InterviewQuestions.tsx
```

## 3. Core Architecture: Hybrid Deterministic + Agentic Pipeline
Never dump entire repositories into an LLM. Follow this 5-node LangGraph.js workflow:

1. **parse_jd (Agentic Node):** Use `withStructuredOutput(JDRequirementsSchema)` to extract Must-Have and Nice-to-Have technical requirements, architectural concepts, and seniority signals from the raw JD.

2. **triage_repos (Deterministic TypeScript Node):**
   - Execute a single `@octokit/graphql` query (`TriageUserRepos`) to fetch up to 20 public, non-fork, owner repositories with languages, `pushedAt`, `defaultBranchRef` latest commit oid (SHA), and `history.totalCount`.
   - Deterministically score and shortlist the top 3–5 repositories based on JD skill/language overlap, commit depth (capped so spam commits do not dominate), and recency.

3. **audit_repo (Agentic Sub-Node — Parallel Fan-Out via Send):**
   - Fetch the recursive file tree (`GET /repos/{owner}/{repo}/git/trees/{sha}?recursive=1`) via `@octokit/rest`.
   - Filter out noise (`package-lock.json`, `yarn.lock`, `pnpm-lock.yaml`, `node_modules/`, `dist/`, `.next/`, binary/image assets, and untouched boilerplate).
   - Select only the 4–6 highest-signal architectural files (entry points, routes, queues, DB schemas, middleware, tests) plus recent non-merge commit diffs.
   - Map concrete code evidence to each JD requirement using strict Zod structured outputs.

4. **verify_citations (Deterministic Anti-Hallucination Gate):**
   - Validate every LLM-cited `filePath` and `commitSha` against the cached GitHub file tree `Set<string>` and commit metadata.
   - Construct immutable permalinks: `https://github.com/{owner}/{repo}/blob/{commitSha}/{filePath}`.
   - Automatically strip invalid citations and downgrade unsupported `Verified` claims to `Unverified`.

5. **synthesize_report (Agentic Node):**
   - Aggregate verified evidence across all audited repos into the final Evidence Matrix (`Verified`, `Partial`, `Unverified`).
   - Generate 3 specific, non-generic technical interview questions grounded in real code choices or missing requirements, plus a candidate Gap-Closing Checklist.

## 4. Strict Engineering & Coding Rules
- **TypeScript Strictness:** No `any` types. Validate all external API inputs, environment variables, and LLM outputs with Zod.
- **Anti-Hallucination First:** Never trust LLM-generated URLs or line numbers without deterministic verification against GitHub API responses.
- **Rate-Limit & Token Discipline:** Always use GraphQL for multi-repo triage, cache GitHub responses by `owner/repo@commitSha`, and cap file reads per repo to prevent context rot.
- **Real-Time UX:** Stream node-by-node progress from `POST /api/audit` using Express Server-Sent Events (SSE) so the UI updates live during 15–30 second audits.
- **Clean Modularity:** Keep LangGraph node logic decoupled from Express HTTP handlers so every node can be unit-tested via CLI scripts.
