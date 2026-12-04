/**
 * Small, eagerly loaded case-study metadata: routes, page titles and descriptions.
 * Keep titles and descriptions in step with scripts/pages-seo.mjs.
 */
export interface CaseStudyMeta {
  slug: 'orqestra' | 'ecommerce-checkout' | 'dev-job-radar';
  name: string;
  title: string;
  description: string;
}

export const CASE_STUDIES: readonly CaseStudyMeta[] = [
  {
    slug: 'orqestra',
    name: 'Orqestra',
    title: 'Orqestra case study: role-scoped B2B workflows | Youssef Saoud',
    description:
      'How Orqestra coordinates projects, vendors and quotations with Spring Boot, Angular and PostgreSQL, and how invitation acceptance stays safe under concurrent requests.',
  },
  {
    slug: 'ecommerce-checkout',
    name: 'E-Commerce checkout',
    title: 'E-Commerce checkout case study: no overselling | Youssef Saoud',
    description:
      'A Spring Boot and PostgreSQL checkout that locks cart and product rows in a fixed order, so two buyers can never both buy the last unit.',
  },
  {
    slug: 'dev-job-radar',
    name: 'Dev Job Radar',
    title: 'Dev Job Radar case study: deduplicated job alerts | Youssef Saoud',
    description:
      'A Python CLI that scrapes job boards, normalizes listings, removes duplicates by source ID and content, and scores them with clear rules.',
  },
];
