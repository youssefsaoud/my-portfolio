import {
  afterNextRender,
  Directive,
  ElementRef,
  inject,
  input,
  NgZone,
  OnDestroy,
} from '@angular/core';

const revealEase = 'cubic-bezier(0.28, 0.11, 0.32, 1)';
const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

@Directive({ selector: '[revealGroup]', standalone: true })
export class RevealGroup implements OnDestroy {
  revealGroup = input('');
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private zone = inject(NgZone);
  private observer?: IntersectionObserver;
  private animations: Animation[] = [];
  private media?: MediaQueryList;
  private stop = () => {
    this.observer?.disconnect();
    this.animations.forEach((a) => a.cancel());
  };
  constructor() {
    afterNextRender(() =>
      this.zone.runOutsideAngular(() => {
        if (reduced() || !('IntersectionObserver' in window)) return;
        this.media = matchMedia('(prefers-reduced-motion: reduce)');
        this.media.addEventListener('change', this.stop);
        const items = this.revealGroup()
          ? Array.from(this.el.querySelectorAll<HTMLElement>(this.revealGroup()))
          : [this.el];
        if(performance.now()>1800){items.forEach(item=>item.dataset['revealCount']='0');return;}
        this.observer = new IntersectionObserver(
          (entries) => {
            const visible = entries.filter((entry) => entry.isIntersecting);
            visible.forEach((entry, i) => {
              const item = entry.target as HTMLElement;
              this.observer!.unobserve(item);
              item.dataset['revealCount'] = '1';
              // Delay only peers arriving together; a later item never waits on unseen siblings.
              this.animations.push(
                item.animate(
                  [
                    { opacity: 0, transform: 'translateY(16px)' },
                    { opacity: 1, transform: 'none' },
                  ],
                  { duration: 600, delay: Math.min(i, 3) * 80, easing: revealEase, fill: 'backwards' },
                ),
              );
            });
          },
          { threshold: 0.06, rootMargin: '0px 0px -24px 0px' },
        );
        items.forEach((item) => {
          if (item.getBoundingClientRect().top < innerHeight) {
            item.dataset['revealCount'] = '0';
            return;
          }
          this.observer!.observe(item);
        });
      }),
    );
  }
  ngOnDestroy() {
    this.stop();
    this.media?.removeEventListener('change', this.stop);
  }
}

@Directive({ selector: '[projectTilt]', standalone: true })
export class ProjectTilt implements OnDestroy {
  private el = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private zone = inject(NgZone);
  private media?: MediaQueryList;
  private frame = 0;
  private cleanups: Array<() => void> = [];
  private reset = () => {
    if(this.frame && typeof cancelAnimationFrame==='function') cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.el.style.setProperty('--tilt-x', '0deg');
    this.el.style.setProperty('--tilt-y', '0deg');
  };
  constructor() {
    afterNextRender(() =>
      this.zone.runOutsideAngular(() => {
        this.media = matchMedia(
          '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
        );
        const change = () => {
          this.reset();
          this.el.classList.toggle(
            'tilt-capable',
            !!this.media?.matches && navigator.maxTouchPoints === 0,
          );
        };
        change();
        const move = (event: PointerEvent) => {
          if (!this.el.classList.contains('tilt-capable') || event.pointerType !== 'mouse') return;
          const bounds = this.el.getBoundingClientRect();
          const x = Math.max(
              -1,
              Math.min(1, ((event.clientX - bounds.left) / bounds.width) * 2 - 1),
            ),
            y = Math.max(-1, Math.min(1, ((event.clientY - bounds.top) / bounds.height) * 2 - 1));
          if(this.frame && typeof cancelAnimationFrame==='function') cancelAnimationFrame(this.frame);
          this.frame = requestAnimationFrame(() => {
            this.el.style.setProperty('--tilt-x', `${-y * 2.5}deg`);
            this.el.style.setProperty('--tilt-y', `${x * 2.5}deg`);
            this.frame = 0;
          });
        };
        const hidden = () => {
          if (document.hidden) this.reset();
        };
        const visibility = new IntersectionObserver((entries) => {
          if (!entries[0].isIntersecting) this.reset();
        });
        visibility.observe(this.el);
        this.media.addEventListener('change', change);
        this.el.addEventListener('pointermove', move, { passive: true });
        this.el.addEventListener('pointerleave', this.reset);
        this.el.addEventListener('pointercancel', this.reset);
        document.addEventListener('visibilitychange', hidden);
        this.cleanups = [
          () => this.media?.removeEventListener('change', change),
          () => this.el.removeEventListener('pointermove', move),
          () => this.el.removeEventListener('pointerleave', this.reset),
          () => this.el.removeEventListener('pointercancel', this.reset),
          () => document.removeEventListener('visibilitychange', hidden),
          () => visibility.disconnect(),
        ];
      }),
    );
  }
  ngOnDestroy() {
    this.reset();
    this.cleanups.forEach((fn) => fn());
  }
}
