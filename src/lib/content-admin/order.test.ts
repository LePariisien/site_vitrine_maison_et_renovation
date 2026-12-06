import { describe, expect, it } from 'vitest';
import { moveId } from './order';

describe('moveId', () => {
  const ids = ['a', 'b', 'c'];

  it('moves an id up and down without mutating the input', () => {
    expect(moveId(ids, 'b', 'up')).toEqual(['b', 'a', 'c']);
    expect(moveId(ids, 'b', 'down')).toEqual(['a', 'c', 'b']);
    expect(ids).toEqual(['a', 'b', 'c']);
  });

  it('returns null at the edges and for unknown ids', () => {
    expect(moveId(ids, 'a', 'up')).toBeNull();
    expect(moveId(ids, 'c', 'down')).toBeNull();
    expect(moveId(ids, 'zzz', 'up')).toBeNull();
  });
});
