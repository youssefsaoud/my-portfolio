import {
  afterNextRender,
  Component,
  signal,
  OnDestroy,
  ElementRef,
  inject,
} from '@angular/core';

@Component({
  selector: 'app-architecture-flow',
  standalone: true,
  imports: [],
  templateUrl: './architecture-flow.html',
  styleUrl: './architecture-flow.css',
})
export class ArchitectureFlow implements OnDestroy {
  readonly stages = [
    {
      name: 'Angular Client',
      detail: 'Initiates the request',
      logo: 'angular',
      description:
        'The Angular interface initiates an API request. Frontend permissions help navigation; the server independently decides access.',
    },
    {
      name: 'Spring Security',
      detail: 'Authentication & authorization',
      logo: 'spring',
      description:
        'The JWT authentication filter establishes identity. Endpoint and method-level checks enforce permissions; data access remains scoped to the authenticated user.',
    },
    {
      name: 'Controller / Service',
      detail: 'Spring Boot business rules',
      logo: 'spring',
      description:
        'Controllers expose HTTP endpoints. Services apply business rules and define transaction boundaries where needed.',
    },
    {
      name: 'Spring Data JPA',
      detail: 'Repository persistence',
      logo: 'hibernate',
      description:
        'Spring Data repositories and Hibernate translate persistence operations. Queries, transaction boundaries and explicit locking support the workflow.',
    },
    {
      name: 'PostgreSQL',
      detail: 'Relational data storage',
      logo: 'postgresql',
      description:
        'PostgreSQL stores business records. The application receives results through the repository and service layers, then returns an HTTP response to the client.',
    },
  ];
  step = signal(-1);
  phase = signal<'idle' | 'request' | 'response' | 'complete'>('idle');
  running = signal(false);
  reduced = signal(false);
  paused = signal(false);
  private host = inject<ElementRef<HTMLElement>>(ElementRef, { optional: true });
  private observer?: IntersectionObserver;
  private media?: MediaQueryList;
  private timer?: ReturnType<typeof setTimeout>;
  private cursor = 0;
  private readonly sequence = [0, 1, 2, 3, 4, 4, 3, 2, 1, 0];
  private preference = () => {
    this.reduced.set(!!this.media?.matches);
    if (this.reduced()) {
      this.clear();
      this.running.set(false);
      this.paused.set(false);
      this.step.set(-1);
      this.phase.set('idle');
    }
  };
  private visibility = () => {
    if (document.hidden) this.pause();
  };
  constructor() {
    afterNextRender(() => {
      this.media = matchMedia('(prefers-reduced-motion: reduce)');
      this.preference();
      this.media.addEventListener('change', this.preference);
      document.addEventListener('visibilitychange', this.visibility);
      const diagram = this.host?.nativeElement.querySelector('.request-flow');
      if (diagram && 'IntersectionObserver' in window) {
        this.observer = new IntersectionObserver((entries) => {
          if (!entries[0].isIntersecting) this.pause();
        });
        this.observer.observe(diagram);
      }
    });
  }
  play() {
    this.clear();
    if (this.reduced()) {
      this.running.set(false);
      this.paused.set(false);
      this.step.set(-1);
      this.phase.set('idle');
      return;
    }
    this.cursor = 0;
    this.running.set(true);
    this.paused.set(false);
    this.advance();
  }
  private advance() {
    if (this.cursor >= this.sequence.length) {
      this.finish();
      return;
    }
    this.step.set(this.sequence[this.cursor]);
    this.phase.set(this.cursor < 5 ? 'request' : 'response');
    this.cursor++;
    this.timer = setTimeout(() => this.advance(), 650);
  }
  pause() {
    if (!this.running()) return;
    this.clear();
    this.running.set(false);
    this.paused.set(true);
  }
  resume() {
    if (!this.paused()) return;
    this.paused.set(false);
    this.running.set(true);
    this.timer = setTimeout(() => this.advance(), 650);
  }
  private finish() {
    this.clear();
    this.running.set(false);
    this.paused.set(false);
    this.step.set(-1);
    this.phase.set('complete');
  }
  private clear() {
    if (this.timer !== undefined) {
      clearTimeout(this.timer);
      this.timer = undefined;
    }
  }
  explanation() {
    if (this.phase() === 'complete')
      return 'Response returned to the Angular client. This is an explanatory request trace, not a live API call or a timing measurement.';
    if (this.step() < 0)
      return 'Follow one illustrative request through the verified application layers, then back to the client. No live data or API call is used.';
    if (this.phase() === 'response')
      return `Response path: results return through ${this.stages[this.step()].name} toward the client.`;
    return this.stages[this.step()].description;
  }
  ngOnDestroy() {
    this.clear();
    this.observer?.disconnect();
    this.media?.removeEventListener('change', this.preference);
    if (typeof document !== 'undefined')
      document.removeEventListener('visibilitychange', this.visibility);
  }
}
