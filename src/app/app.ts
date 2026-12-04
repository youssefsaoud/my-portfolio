import { Component, signal, inject, afterNextRender, PLATFORM_ID } from '@angular/core';
import { DOCUMENT, ViewportScroller, isPlatformBrowser } from '@angular/common';
import { Router, RouterOutlet, RouterLink, NavigationEnd } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from './icon';
import { ProductionSeo } from './production-seo';
import { RevealGroup } from './motion.directives';
@Component({
  selector: 'app-root',
  imports: [Icon, RevealGroup, RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  private document = inject(DOCUMENT);
  readonly primarySkills = ['Java', 'Spring Boot', 'REST APIs', 'PostgreSQL', 'Angular', 'TypeScript'];
  readonly alsoUsedSkills = [
    'Spring Security',
    'JWT',
    'Hibernate / JPA',
    'MongoDB',
    'Maven',
    'Docker',
    'GitLab CI',
    'Git',
    'Swagger / OpenAPI',
  ];
  readonly otherPublications = [
    {
      title: 'A Practical Spring Boot Backend Checklist for 2027',
      source: 'DEV Community',
      category: 'Engineering practice',
      url: 'https://dev.to/youssefsaoud/youssef-saoud-a-practical-spring-boot-backend-checklist-for-2027-2j36',
    },
    {
      title: 'Reliable Employee Invitations in Spring Boot and PostgreSQL: An Orqestra Case Study',
      source: 'Zenodo · Technical note',
      category: 'Spring Boot / PostgreSQL',
      url: 'https://zenodo.org/records/23934011',
    },
    {
      title: 'Building Backend Dashboards That Respect Access and Data',
      source: 'LinkedIn',
      category: 'Authorization / Analytics',
      url: 'https://www.linkedin.com/pulse/youssef-saoud-building-backend-dashboards-respect-access-saoud-zdlze/',
    },
    {
      title: 'Designing REST APIs That Handle Retries Safely',
      source: 'LinkedIn',
      category: 'API design / Reliability',
      url: 'https://www.linkedin.com/pulse/youssef-saoud-designing-rest-apis-handle-retries-safely-youssef-saoud-lfwje/',
    },
    {
      title: 'Why Duplicate Detection Needs More Than Matching Titles',
      source: 'LinkedIn',
      category: 'Data integrity',
      url: 'https://www.linkedin.com/pulse/youssef-saoud-why-duplicate-detection-needs-more-than-youssef-saoud-cxt7e/',
    },
  ];
  home = signal(true);
  menu = signal(false);
  light = signal(true);
  email = 'saoud.youssef02013@gmail.com';
  copied = signal(false);
  stickyEmail = signal(false);
  constructor() {
    inject(ProductionSeo);
    const router = inject(Router);
    const scroller = inject(ViewportScroller);
    const browser = isPlatformBrowser(inject(PLATFORM_ID));
    const isHome = (url: string) => url.split(/[?#]/)[0].replace(/\/$/, '') === '';
    const updateRoute = () => this.home.set(isHome(router.url));
    this.home.set(isHome(this.document.location?.pathname ?? '/'));
    // The sticky Email me pill appears only once the page's own first contact link has scrolled away.
    const updateSticky = () => {
      const anchor = this.document.querySelector('[data-sticky-anchor]');
      this.stickyEmail.set(!!anchor && anchor.getBoundingClientRect().bottom < 0);
    };
    router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd) {
        updateRoute();
        if (this.menu()) this.closeMenu();
        if (browser) setTimeout(updateSticky);
      }
    });
    afterNextRender(() => {
      scroller.setOffset(() => [0, (this.document.querySelector('.header')?.getBoundingClientRect().height ?? 88) + 24]);
      window.addEventListener('scroll', updateSticky, { passive: true });
      updateSticky();
      try {
        this.light.set(localStorage.getItem('portfolio-theme') !== 'dark');
        this.applyTheme();
      } catch {}
    });
  }
  applyTheme() {
    this.document.documentElement.dataset['theme'] = this.light() ? 'light' : 'dark';
  }
  toggleTheme() {
    this.light.update((v) => !v);
    this.applyTheme();
    try {
      localStorage.setItem('portfolio-theme', this.light() ? 'light' : 'dark');
    } catch {}
  }
  toggleMenu() {
    this.menu.update((v) => !v);
    this.document.body.style.overflow = this.menu() ? 'hidden' : '';
    if (this.menu())
      setTimeout(() => this.document.querySelector<HTMLElement>('#navigation a')?.focus());
  }
  closeMenu(restore = false) {
    this.menu.set(false);
    this.document.body.style.overflow = '';
    if (restore) this.document.getElementById('menu-toggle')?.focus();
  }
  onKey(event: KeyboardEvent) {
    if (event.key === 'Escape') {
      this.closeMenu(true);
    }
    if (event.key === 'Tab' && this.menu()) {
      const items = Array.from(
        this.document.querySelectorAll<HTMLElement>(
          '#menu-toggle,#navigation a,#navigation button',
        ),
      );
      const first = items[0],
        last = items.at(-1);
      if (event.shiftKey && this.document.activeElement === first) {
        event.preventDefault();
        last?.focus();
      } else if (!event.shiftKey && this.document.activeElement === last) {
        event.preventDefault();
        first?.focus();
      }
    }
  }
  async copyEmail() {
    try {
      await navigator.clipboard.writeText(this.email);
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch {
      this.document.getElementById('email-link')?.focus();
    }
  }
}
