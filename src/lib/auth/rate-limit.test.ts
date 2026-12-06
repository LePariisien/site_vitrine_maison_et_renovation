import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearFailures, isRateLimited, recordFailure } from './rate-limit';

describe('login rate limit', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    clearFailures('1.1.1.1');
    clearFailures('2.2.2.2');
    vi.useRealTimers();
  });

  it('blocks a key after 5 failures', () => {
    for (let i = 0; i < 4; i++) recordFailure('1.1.1.1');
    expect(isRateLimited('1.1.1.1')).toBe(false);

    recordFailure('1.1.1.1');
    expect(isRateLimited('1.1.1.1')).toBe(true);
  });

  it('tracks each key separately', () => {
    for (let i = 0; i < 5; i++) recordFailure('1.1.1.1');

    expect(isRateLimited('1.1.1.1')).toBe(true);
    expect(isRateLimited('2.2.2.2')).toBe(false);
  });

  it('unblocks after the 15 minute window', () => {
    for (let i = 0; i < 5; i++) recordFailure('1.1.1.1');
    expect(isRateLimited('1.1.1.1')).toBe(true);

    vi.advanceTimersByTime(15 * 60 * 1000 + 1);
    expect(isRateLimited('1.1.1.1')).toBe(false);
  });

  it('clears the counter on demand (after a successful login)', () => {
    for (let i = 0; i < 5; i++) recordFailure('1.1.1.1');

    clearFailures('1.1.1.1');
    expect(isRateLimited('1.1.1.1')).toBe(false);
  });
});
