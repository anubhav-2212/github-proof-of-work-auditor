import { z } from 'zod';

export const SkillCategoryEnum = z.enum([
  'language',
  'framework',
  'database',
  'infrastructure',
  'system_design',
  'testing_and_ci',
  'domain_knowledge',
  'general'
]);

export type SkillCategory = z.infer<typeof SkillCategoryEnum>;

export const SkillItemSchema = z.object({
  name: z.string().describe('Name of the skill, language, framework, database, or competency (e.g. Go, PostgreSQL, Kubernetes)'),
  category: SkillCategoryEnum.describe('Technical category of the requirement'),
  description: z.string().describe('Specific requirement context or detail mentioned in the JD'),
  minExperience: z.string().optional().describe('Minimum experience or level if specified (e.g. "5+ years", "Senior", "Expert")')
});

export const ParsedJdSchema = z.object({
  roleTitle: z.string().describe('Job title of the role (e.g. Senior Backend Engineer)'),
  experienceLevel: z.string().describe('Seniority level (e.g. Junior, Mid-Level, Senior, Staff, Principal, Lead)'),
  domain: z.string().optional().describe('Primary domain or industry (e.g. Distributed Systems, FinTech, Web3, Cloud Infrastructure)'),
  summary: z.string().describe('A 2-3 sentence executive overview of the role scope and main objectives'),
  mustHaveSkills: z.array(SkillItemSchema).describe('Mandatory, non-negotiable technical requirements and qualifications'),
  niceToHaveSkills: z.array(SkillItemSchema).describe('Bonus, preferred, optional, or plus qualifications'),
  keyResponsibilities: z.array(z.string()).optional().describe('Top 3-5 primary responsibilities or day-to-day deliverables')
});

export type SkillItem = z.infer<typeof SkillItemSchema>;
export type ParsedJd = z.infer<typeof ParsedJdSchema>;
