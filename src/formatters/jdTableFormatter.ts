import type { ParsedJd, SkillItem } from '../types/jd.js';

// ANSI color escape codes for terminal formatting
const colors = {
  reset: '\x1b[0m',
  bold: '\x1b[1m',
  dim: '\x1b[2m',
  cyan: '\x1b[36m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  gray: '\x1b[90m',
  bgBlue: '\x1b[44m',
  bgMagenta: '\x1b[45m',
  white: '\x1b[37m'
};

function stripAnsi(str: string): string {
  // eslint-disable-next-line no-control-regex
  return str.replace(/\x1b\[[0-9;]*m/g, '');
}

/**
 * Wraps text into multiple lines of at most maxLen characters.
 */
function wrapText(text: string, maxLen: number): string[] {
  if (!text || text.length <= maxLen) return [text || ''];
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxLen) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

/**
 * Formats a single skill into printable lines for a column.
 */
function formatSkillLines(skill: SkillItem | undefined, colWidth: number): string[] {
  if (!skill) {
    return [' '.repeat(colWidth)];
  }

  const badge = `[${skill.category}]`;
  const exp = skill.minExperience ? ` (${skill.minExperience})` : '';
  const header = `• ${skill.name}${exp} ${badge}`;
  const headerLines = wrapText(header, colWidth);

  const descPrefix = '    ';
  const descWidth = colWidth - descPrefix.length;
  const descLines = wrapText(skill.description, descWidth).map(l => descPrefix + l);

  return [...headerLines, ...descLines, ''];
}

/**
 * Renders a side-by-side, two-column terminal view of Must-Have vs Nice-to-Have skills.
 */
export function formatJdTwoColumnTerminal(jd: ParsedJd, totalWidth = 104): string {
  const colWidth = Math.floor((totalWidth - 3) / 2); // 3 borders: left, middle, right
  const lines: string[] = [];

  // Header banner
  lines.push('═'.repeat(totalWidth));
  lines.push(`${colors.bold}${colors.cyan}🎯 ROLE PROFILE: ${jd.roleTitle.toUpperCase()}${colors.reset}`);
  lines.push(`${colors.dim}Seniority: ${colors.reset}${colors.bold}${jd.experienceLevel}${colors.reset} | ${colors.dim}Domain: ${colors.reset}${jd.domain || 'General Software Engineering'}`);
  lines.push(`${colors.dim}Summary: ${jd.summary}${colors.reset}`);
  lines.push('═'.repeat(totalWidth));

  // Column Headers
  const leftHeaderTitle = ' MUST-HAVE SKILLS (Required)';
  const rightHeaderTitle = ' NICE-TO-HAVE SKILLS (Preferred)';
  const leftHeaderPadded = leftHeaderTitle.padEnd(colWidth);
  const rightHeaderPadded = rightHeaderTitle.padEnd(colWidth);

  lines.push(
    `┌${'─'.repeat(colWidth)}┬${'─'.repeat(colWidth)}┐\n` +
    `│${colors.bold}${colors.green}${leftHeaderPadded}${colors.reset}│${colors.bold}${colors.yellow}${rightHeaderPadded}${colors.reset}│\n` +
    `├${'─'.repeat(colWidth)}┼${'─'.repeat(colWidth)}┤`
  );

  const mustSkills = jd.mustHaveSkills || [];
  const niceSkills = jd.niceToHaveSkills || [];
  const maxSkills = Math.max(mustSkills.length, niceSkills.length);

  for (let i = 0; i < maxSkills; i++) {
    const leftSkill = mustSkills[i];
    const rightSkill = niceSkills[i];

    const leftLines = formatSkillLines(leftSkill, colWidth);
    const rightLines = formatSkillLines(rightSkill, colWidth);
    const rowHeight = Math.max(leftLines.length, rightLines.length);

    for (let r = 0; r < rowHeight; r++) {
      const leftRaw = leftLines[r] ?? '';
      const rightRaw = rightLines[r] ?? '';

      const leftStripped = stripAnsi(leftRaw);
      const rightStripped = stripAnsi(rightRaw);

      const leftPad = ' '.repeat(Math.max(0, colWidth - leftStripped.length));
      const rightPad = ' '.repeat(Math.max(0, colWidth - rightStripped.length));

      lines.push(`│${leftRaw}${leftPad}│${rightRaw}${rightPad}│`);
    }

    if (i < maxSkills - 1) {
      lines.push(`├${'─'.repeat(colWidth)}┼${'─'.repeat(colWidth)}┤`);
    }
  }

  lines.push(`└${'─'.repeat(colWidth)}┴${'─'.repeat(colWidth)}┘`);

  if (jd.keyResponsibilities && jd.keyResponsibilities.length > 0) {
    lines.push(`\n${colors.bold}Key Deliverables & Responsibilities:${colors.reset}`);
    for (const resp of jd.keyResponsibilities) {
      lines.push(`  ✓ ${resp}`);
    }
  }

  return lines.join('\n');
}

/**
 * Formats Must-Have and Nice-to-Have skills into a GitHub Flavored Markdown two-column table.
 */
export function formatJdTwoColumnMarkdown(jd: ParsedJd): string {
  const lines: string[] = [];

  lines.push(`## Role Profile: ${jd.roleTitle}`);
  lines.push(`- **Seniority / Level**: ${jd.experienceLevel}`);
  if (jd.domain) lines.push(`- **Domain**: ${jd.domain}`);
  lines.push(`- **Executive Summary**: ${jd.summary}\n`);

  lines.push('### Required vs. Preferred Competency Matrix\n');
  lines.push('| Must-Have Skills (Required) | Nice-to-Have Skills (Preferred / Bonus) |');
  lines.push('| :--- | :--- |');

  const mustSkills = jd.mustHaveSkills || [];
  const niceSkills = jd.niceToHaveSkills || [];
  const maxSkills = Math.max(mustSkills.length, niceSkills.length);

  for (let i = 0; i < maxSkills; i++) {
    const m = mustSkills[i];
    const n = niceSkills[i];

    const leftCell = m
      ? `**${m.name}** \`${m.category}\`${m.minExperience ? ` (${m.minExperience})` : ''}<br/>${m.description.replace(/\|/g, '\\|')}`
      : '—';

    const rightCell = n
      ? `**${n.name}** \`${n.category}\`${n.minExperience ? ` (${n.minExperience})` : ''}<br/>${n.description.replace(/\|/g, '\\|')}`
      : '—';

    lines.push(`| ${leftCell} | ${rightCell} |`);
  }

  if (jd.keyResponsibilities && jd.keyResponsibilities.length > 0) {
    lines.push('\n### Key Responsibilities');
    for (const resp of jd.keyResponsibilities) {
      lines.push(`- ${resp}`);
    }
  }

  return lines.join('\n');
}

/**
 * Formats ParsedJd into formatted JSON.
 */
export function formatJdJson(jd: ParsedJd): string {
  return JSON.stringify(jd, null, 2);
}
