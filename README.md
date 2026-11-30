# GitHub Proof-of-Work & Commit-Depth Auditor

> Evidence-backed GitHub Proof-of-Work Auditor replacing resume keyword matching with verified code citations, powered by LangGraph, Google Gemini, and GitHub GraphQL/REST APIs.

---

## 🎯 Product Vision

Resumes and LinkedIn profiles are filled with superficial keyword claims (*"5+ years in Go, Kubernetes, Kafka, Distributed Systems"*). The **GitHub Proof-of-Work Auditor** solves this by autonomously auditing public code contributions against Job Descriptions:

1. **Recruiter / Engineering Manager Mode:**
   - Input a Job Description (JD) and a GitHub username.
   - Generates an **Evidence Matrix** (`Verified` | `Partial` | `Unverified`) with clickable commit-SHA permalinks.
   - Generates **3 tailored technical interview questions** targeting actual architectural trade-offs or gaps found in candidate code.

2. **Candidate / Developer Self-Audit Mode:**
   - Run your own GitHub profile against target JDs before applying.
   - Receives an actionable **Gap-Closing Checklist** detailing which patterns, tests, or features to build next to verify missing skills.
   - Generates a shareable Proof-of-Work Report Card (`/report/:id`) for cold outreach.

---

## 🏗️ 5-Node Hybrid Architecture

Never dump entire repositories into an LLM. This project uses a **5-Node LangGraph.js pipeline**:

```text
┌─────────────────┐       ┌────────────────────────┐
│ Job Description │       │  GitHub Candidate Work │
│  (JD text/file) │       │ (GraphQL User Triage)  │
└────────┬────────┘       └───────────┬────────────┘
         │                            │
         ▼                            ▼
   [Node 1: parse_jd]         [Node 2: triage_repos]
   Structured Zod extraction  GraphQL single-query triage
   Must-Have vs Nice-to-Have  Scores top 3-5 repos
         │                            │
         └─────────────┬──────────────┘
                       ▼
             [Node 3: audit_repo]
             Parallel Fan-out via Send()
             AST & diff analysis on high-signal files
                       │
                       ▼
             [Node 4: verify_citations]
             Deterministic anti-hallucination gate
             Validates SHA + filePath permalinks
                       │
                       ▼
             [Node 5: synthesize_report]
             Evidence Matrix, 3 targeted questions,
             and candidate Gap-Closing Checklist
```

---

## 🚀 Quickstart

### Prerequisites
- Node.js 20+
- Google Gemini API Key
- GitHub Personal Access Token

### Setup
```bash
# Clone the repository
git clone https://github.com/anubhav-2212/github-proof-of-work-auditor.git
cd github-proof-of-work-auditor

# Install dependencies
npm install

# Configure environment variables
cp .env.example .env
# Edit .env with your GEMINI_API_KEY and GITHUB_TOKEN
```

### Run Node 1 Verification Test
```bash
npm test
```

### CLI Usage
```bash
npm run parse-jd test/fixtures/sampleJd.txt
```

---

## 🛡️ License
ISC
