import { describe, it, expect } from 'vitest';
import cond from './cond';
import pipe from '../composition/pipe';
import isNil from '../equality/isNil';

describe('cond', () => {
  it('returns the first matching branch', () => {
    const fn = cond<number, string>([
      [(n) => n > 10, () => 'big'],
      [(n) => n > 0, () => 'small'],
    ]);

    expect(fn(5)).toBe('small');
    expect(fn(11)).toBe('big');
  });

  it('returns undefined when no predicate matches', () => {
    const fn = cond<number, string>([
      [(n) => n < 0, () => 'neg'],
      [(n) => n > 5, () => 'gt5'],
    ]);

    expect(fn(0)).toBeUndefined();
  });

  it('passes the original value to handler', () => {
    const fn = cond<number, number>([
      [(n) => n % 2 === 0, (n) => n * 2],
      [() => true, (n) => n + 1],
    ]);

    expect(fn(4)).toBe(8);
    expect(fn(3)).toBe(4);
  });

  it('gives a later branch what the earlier guards leave', () => {
    const describeValue = (value: string | number | null) =>
      pipe(
        value,
        cond([
          [isNil, () => 'none'],
          [(v) => typeof v === 'string', (v) => v.toUpperCase()],
          [() => true, (v) => v.toFixed(1)],
        ])
      );

    expect([null, 'a', 2].map(describeValue)).toEqual(['none', 'A', '2.0']);
  });

  it('uses every branch of a long list', () => {
    const no = () => false;
    const last = cond([
      [no, () => 0], [no, () => 1], [no, () => 2], [no, () => 3], [no, () => 4], [no, () => 5],
      [no, () => 6], [no, () => 7], [no, () => 8], [no, () => 9], [no, () => 10], [() => true, () => 'last'],
    ]);

    expect(last(1)).toBe('last');
  });
});
