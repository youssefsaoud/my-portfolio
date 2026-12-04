import { DOCUMENT } from '@angular/common';
import { inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CASE_STUDIES } from './case-study-seo';

const HOME_TITLE = 'Youssef Saoud: Java Full Stack Developer | Spring Boot, Angular';
const HOME_DESCRIPTION =
  'Java full stack developer working with Spring Boot, Angular and PostgreSQL. Projects and engineering notes by Youssef Saoud.';

/** Keeps static page metadata accurate after Angular client-side navigation. */
@Injectable({ providedIn: 'root' })
export class ProductionSeo {
  private document = inject(DOCUMENT);
  private title = inject(Title);
  private meta = inject(Meta);
  constructor() {
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (!(event instanceof NavigationEnd)) return;
      const path = event.urlAfterRedirects.split(/[?#]/)[0].replace(/\/$/, '');
      const study = CASE_STUDIES.find((c) => path === `/work/${c.slug}`);
      const title = study?.title ?? HOME_TITLE;
      const description = study?.description ?? HOME_DESCRIPTION;
      this.title.setTitle(title);
      this.meta.updateTag({ name: 'description', content: description });
      this.meta.updateTag({ name: 'robots', content: 'index, follow' });
      this.meta.updateTag({ property: 'og:title', content: title });
      this.meta.updateTag({ name: 'twitter:title', content: title });
      this.meta.updateTag({ name: 'twitter:description', content: description });
      this.meta.updateTag({ property: 'og:description', content: description });
      this.meta.updateTag({ property: 'og:type', content: study ? 'article' : 'website' });
      const origin = this.document.querySelector<HTMLMetaElement>('meta[name="production-origin"]')?.content;
      if (!origin) return;
      const url = origin + (study ? `/work/${study.slug}/` : '/');
      const canonical = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (canonical) canonical.href = url;
      this.meta.updateTag({ property: 'og:url', content: url });
      const schema = this.document.getElementById('portfolio-structured-data');
      if (schema?.textContent) {
        const data = JSON.parse(schema.textContent);
        const page = data['@graph'].find((item: { '@type': string }) => item['@type'] === 'WebPage');
        if (page) { page.url = url; page['@id'] = url + '#page'; page.name = title; page.description = description; }
        schema.textContent = JSON.stringify(data);
      }
    });
  }
}
