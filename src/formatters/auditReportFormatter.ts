import type { AuditReport } from '../types/report.js';

const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
};

/**
 * Formats the complete Proof-of-Work Audit Report for terminal display.
 */
export function formatAuditReportTerminal(report: AuditReport): string {
  const lines: string[] = [];
  const width = 100;

  lines.push('═'.repeat(width));
  lines.push(`${colors.bold}${colors.cyan}📋 GITHUB PROOF-OF-WORK AUDIT REPORT${colors.reset}`);
  lines.push(`${colors.dim}Candidate:${colors.reset} ${colors.bold}@${report.candidateUsername}${colors.reset} | ${colors.dim}Target Role:${colors.reset} ${colors.bold}${report.targetRole}${colors.reset} (${report.experienceLevelRequired})`);
  lines.push(`${colors.dim}Match Score:${colors.reset} ${colors.bold}${colors.green}${report.overallMatchScore}/100${colors.reset} | ${colors.dim}Seniority Fit:${colors.reset} ${colors.bold}${report.seniorityFit}${colors.reset}`);
  lines.push('═'.repeat(width));

  lines.push(`\n${colors.bold}Executive Summary:${colors.reset}`);
  lines.push(report.executiveSummary);

  lines.push(`\n${colors.bold}Engineering Quality Signals:${colors.reset}`);
  lines.push(`  • Test Suite Presence:   ${report.qualitySignals.testSuitePresence ? `${colors.green}VERIFIED PRESENT${colors.reset}` : `${colors.red}NONE FOUND${colors.reset}`}`);
  lines.push(`  • Commit Discipline:     ${report.qualitySignals.commitDiscipline}`);
  lines.push(`  • Architecture Maturity: ${report.qualitySignals.architectureMaturity}`);
  lines.push(`  • Production Readiness:  ${report.qualitySignals.productionReadiness}`);

  lines.push(`\n${colors.bold}Evidence-Backed Requirement Matrix:${colors.reset}`);
  lines.push('─'.repeat(width));

  for (const item of report.evidenceMatrix) {
    const badge =
      item.status === 'VERIFIED'
        ? `${colors.green}[VERIFIED]${colors.reset}`
        : item.status === 'PARTIAL'
        ? `${colors.yellow}[PARTIAL]${colors.reset}`
        : `${colors.red}[UNVERIFIED]${colors.reset}`;

    const reqType = item.isMustHave ? `${colors.bold}(Must-Have)${colors.reset}` : `(Nice-to-Have)`;
    lines.push(`\n${badge} ${colors.bold}${item.skillName}${colors.reset} ${reqType} [${item.category}] - Confidence: ${item.confidenceScore}%`);
    lines.push(`  Critique: ${item.gapOrTradeoff}`);

    if (item.permalinks && item.permalinks.length > 0) {
      lines.push(`  Verified Citations:`);
      for (const link of item.permalinks) {
        lines.push(`    🔗 ${link}`);
      }
    }
  }

  // Recruiter Mode Section
  lines.push(`\n${'═'.repeat(width)}`);
  lines.push(`${colors.bold}${colors.magenta}🎯 HIRING MANAGER / RECRUITER MODE: 3 TAILORED TECHNICAL QUESTIONS${colors.reset}`);
  lines.push('═'.repeat(width));

  report.interviewQuestions.forEach((q, idx) => {
    lines.push(`\n${colors.bold}Question ${idx + 1}: ${q.question}${colors.reset}`);
    lines.push(`  ${colors.dim}Targeted Competency:${colors.reset} ${q.targetedSkillOrGap}`);
    lines.push(`  ${colors.dim}Context from Code:${colors.reset}   ${q.contextFromCandidateCode}`);
    lines.push(`  ${colors.dim}What Good Looks Like:${colors.reset} ${q.whatGoodLooksLike}`);
  });

  // Candidate Self-Audit Mode Section
  lines.push(`\n${'═'.repeat(width)}`);
  lines.push(`${colors.bold}${colors.yellow}🛠️ CANDIDATE SELF-AUDIT MODE: ACTIONABLE GAP-CLOSING CHECKLIST${colors.reset}`);
  lines.push('═'.repeat(width));

  report.gapClosingChecklist.forEach((gap, idx) => {
    lines.push(`\n${idx + 1}. ${colors.bold}${gap.skillName}${colors.reset} (${gap.currentStatus})`);
    lines.push(`   • ${colors.bold}Action:${colors.reset} ${gap.recommendedAction}`);
    lines.push(`   • ${colors.bold}Where:${colors.reset}  ${gap.suggestedRepoOrPattern}`);
    lines.push(`   • ${colors.bold}Proof:${colors.reset}  ${gap.expectedProof}`);
  });

  lines.push(`\n${'═'.repeat(width)}`);
  return lines.join('\n');
}

/**
 * Formats the complete Proof-of-Work Audit Report as GitHub Flavored Markdown.
 */
export function formatAuditReportMarkdown(report: AuditReport): string {
  const lines: string[] = [];

  lines.push(`# Proof-of-Work Audit Report: @${report.candidateUsername}`);
  lines.push(`- **Target Role:** ${report.targetRole} (${report.experienceLevelRequired})`);
  lines.push(`- **Overall Match Score:** **${report.overallMatchScore}/100**`);
  lines.push(`- **Seniority Fit:** \`${report.seniorityFit}\`\n`);

  lines.push(`## Executive Summary\n${report.executiveSummary}\n`);

  lines.push(`## Engineering Quality Signals`);
  lines.push(`- **Test Suite Presence:** ${report.qualitySignals.testSuitePresence ? '✅ Yes' : '❌ None Found'}`);
  lines.push(`- **Commit Discipline:** ${report.qualitySignals.commitDiscipline}`);
  lines.push(`- **Architecture Maturity:** ${report.qualitySignals.architectureMaturity}`);
  lines.push(`- **Production Readiness:** ${report.qualitySignals.productionReadiness}\n`);

  lines.push(`## Verified Evidence Matrix\n`);
  lines.push(`| Status | Requirement | Category | Confidence | Permalinks & Citations |`);
  lines.push(`| :--- | :--- | :--- | :--- | :--- |`);

  for (const item of report.evidenceMatrix) {
    const statusIcon =
      item.status === 'VERIFIED' ? '🟢 Verified' : item.status === 'PARTIAL' ? '🟡 Partial' : '⚪ Unverified';
    const links = (item.permalinks || []).map((p) => `[Inspect Code](${p})`).join(', ') || 'None';

    lines.push(`| ${statusIcon} | **${item.skillName}** ${item.isMustHave ? '*(Must-Have)*' : ''} | \`${item.category}\` | ${item.confidenceScore}% | ${links} |`);
  }

  lines.push(`\n## 🎯 Recruiter & Engineering Manager Mode: Tailored Interview Questions\n`);
  report.interviewQuestions.forEach((q, idx) => {
    lines.push(`### Question ${idx + 1}: ${q.question}`);
    lines.push(`- **Targeted Skill / Trade-off:** ${q.targetedSkillOrGap}`);
    lines.push(`- **Code Context:** ${q.contextFromCandidateCode}`);
    lines.push(`- **What Good Looks Like:** ${q.whatGoodLooksLike}\n`);
  });

  lines.push(`## 🛠️ Candidate Self-Audit Mode: Actionable Gap-Closing Checklist\n`);
  report.gapClosingChecklist.forEach((gap, idx) => {
    lines.push(`### ${idx + 1}. ${gap.skillName} (\`${gap.currentStatus}\`)`);
    lines.push(`- **Recommended Action:** ${gap.recommendedAction}`);
    lines.push(`- **Target Repo / Architecture:** ${gap.suggestedRepoOrPattern}`);
    lines.push(`- **Proof Required to Verify:** ${gap.expectedProof}\n`);
  });

  return lines.join('\n');
}
