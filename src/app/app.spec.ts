import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ArchitectureFlow } from './architecture-flow';

describe('Architecture request trace', () => {
  let flow: ArchitectureFlow;
  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    flow = TestBed.runInInjectionContext(() => new ArchitectureFlow());
  });
  afterEach(() => {
    flow.ngOnDestroy();
    vi.useRealTimers();
    TestBed.resetTestingModule();
  });
  it('traverses all verified stages outward then returns and finishes', () => {
    flow.play();
    const seen = [flow.step()];
    for (let i = 0; i < 9; i++) {
      vi.advanceTimersByTime(650);
      seen.push(flow.step());
    }
    expect(seen).toEqual([0, 1, 2, 3, 4, 4, 3, 2, 1, 0]);
    expect(flow.phase()).toBe('response');
    vi.advanceTimersByTime(650);
    expect(flow.phase()).toBe('complete');
    expect(flow.running()).toBe(false);
    expect(vi.getTimerCount()).toBe(0);
  });
  it('pauses without advancing and resumes from the same request', () => {
    flow.play();
    vi.advanceTimersByTime(650);
    flow.pause();
    vi.advanceTimersByTime(5000);
    expect(flow.step()).toBe(1);
    expect(vi.getTimerCount()).toBe(0);
    flow.resume();
    vi.advanceTimersByTime(650);
    expect(flow.step()).toBe(2);
  });
  it('does not schedule an animation for reduced motion', () => {
    const baseline = vi.getTimerCount();
    flow.reduced.set(true);
    flow.play();
    expect(flow.running()).toBe(false);
    expect(flow.step()).toBe(-1);
    expect(vi.getTimerCount()).toBe(baseline);
  });
  it('cleans up the pending trace when destroyed', () => {
    const baseline = vi.getTimerCount();
    flow.play();
    expect(vi.getTimerCount()).toBe(baseline + 1);
    flow.ngOnDestroy();
    expect(vi.getTimerCount()).toBe(baseline);
  });
});
