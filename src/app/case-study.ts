import { Component, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import hljs from 'highlight.js/lib/core';
import java from 'highlight.js/lib/languages/java';
import python from 'highlight.js/lib/languages/python';
import { ArchitectureFlow } from './architecture-flow';
import { CASE_STUDY_CONTENT, CaseStudy as CaseStudyContent } from './case-studies';
import { CASE_STUDIES } from './case-study-seo';
import { RevealGroup } from './motion.directives';

hljs.registerLanguage('java', java);
hljs.registerLanguage('python', python);

/* Rendered by scripts/render-diagrams.mjs at 900, 1800 and 2760px wide, in the palette of the Orqestra screenshots. */
const HERO_IMAGES: Partial<Record<CaseStudyContent['slug'], { name: string; alt: string }>> = {
  'ecommerce-checkout': {
    name: 'ecommerce-checkout-diagram',
    alt: 'Checkout flow: two buyers reach checkout, which locks the cart, then locks products in ID order in PostgreSQL. One buyer gets Order created, the other Out of stock.',
  },
  'dev-job-radar': {
    name: 'dev-job-radar-diagram',
    alt: 'Scrape run: LinkedIn and Indeed listings are normalized, deduplicated by source ID and a seen set, scored, stored in SQLite, with an optional Telegram alert.',
  },
};

@Component({
  selector: 'app-case-study',
  imports: [RouterLink, ArchitectureFlow, RevealGroup],
  templateUrl: './case-study.html',
  styleUrl: './case-study.css',
})
export class CaseStudy {
  readonly email = 'saoud.youssef02013@gmail.com';
  readonly study: CaseStudyContent;
  readonly code: string;
  readonly previous;
  readonly next;
  readonly heroImage: { name: string; alt: string } | null;

  constructor() {
    const slug = inject(ActivatedRoute).snapshot.data['slug'] as CaseStudyContent['slug'];
    this.study = CASE_STUDY_CONTENT[slug];
    this.heroImage = HERO_IMAGES[slug] ?? null;
    this.code = hljs.highlight(this.study.hardPart.code.source, {
      language: this.study.hardPart.code.language,
    }).value;
    const index = CASE_STUDIES.findIndex((c) => c.slug === slug);
    this.previous = CASE_STUDIES[(index + CASE_STUDIES.length - 1) % CASE_STUDIES.length];
    this.next = CASE_STUDIES[(index + 1) % CASE_STUDIES.length];
  }
}
