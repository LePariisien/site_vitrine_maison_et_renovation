import { describe, expect, it } from 'vitest';
import { isExternalUrl } from './utils';

describe('isExternalUrl', () => {
  it('returns false for an internal absolute path', () => {
    expect(isExternalUrl('/contact')).toBe(false);
  });

  it('returns false for an anchor link', () => {
    expect(isExternalUrl('#services')).toBe(false);
  });

  it('returns false for a protocol-relative URL', () => {
    expect(isExternalUrl('//example.com')).toBe(false);
  });

  it('returns true for an http(s) absolute URL', () => {
    expect(isExternalUrl('https://example.com')).toBe(true);
    expect(isExternalUrl('http://example.com')).toBe(true);
  });
});
