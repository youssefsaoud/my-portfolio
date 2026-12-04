import { Routes } from '@angular/router';
import { CASE_STUDIES } from './case-study-seo';

const caseStudy = () => import('./case-study').then((m) => m.CaseStudy);

export const routes: Routes = [
  { path: '', pathMatch: 'full', children: [] },
  ...CASE_STUDIES.map((c) => ({
    path: `work/${c.slug}`,
    loadComponent: caseStudy,
    data: { slug: c.slug },
  })),
];
