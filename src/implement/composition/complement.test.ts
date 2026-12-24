import { describe, it, expect } from 'vitest';
import complement from './complement';
import filter from '../array/filter';
import ifElse from '../control/ifElse';
import unless from '../control/unless';
import when from '../control/when';
import isNil from '../equality/isNil';
import pipe from './pipe';

describe('complement', () => {
  it('negates predicate results', () => {
    const isEven = (n: number) => n % 2 === 0;
    expect(complement(isEven, 2)).toBe(false);
    expect(complement(isEven, 3)).toBe(true);
  });

  it('supports data-last usage', () => {
    const isEven = (n: number) => n % 2 === 0;
    const isOdd = complement(isEven);
    expect(isOdd(1)).toBe(true);
    expect(isOdd(2)).toBe(false);
  });

  it('removes null and undefined with isNil', () => {
    const names: (string | null | undefined)[] = ['a', null, '', undefined];
    expect(pipe(names, filter(complement(isNil)))).toEqual(['a', '']);
    expect(names.filter(complement(isNil))).toEqual(['a', '']);
  });

  it('chooses the same side as its type in when, unless and ifElse', () => {
    const size = when(complement(isNil), (value: string) => value.length);
    const orAnon = (value: string | null) => pipe(value, unless(complement(isNil), () => 'anon'));
    const describeName = (value: string | null) =>
      pipe(value, ifElse(complement(isNil), (name) => name.toUpperCase(), (none) => [none]));
    expect(size('abc')).toBe(3);
    expect(pipe(null as string | null, when(complement(isNil), (value) => value.length))).toBeNull();
    expect([orAnon('a'), orAnon(null)]).toEqual(['a', 'anon']);
    expect([describeName('a'), describeName(null)]).toEqual(['A', [null]]);
  });

  it('passes every argument on to the predicate', () => {
    const isAfter = complement((value: number, index: number) => value <= index);
    expect([0, 5, 1, 9].filter(isAfter)).toEqual([5, 9]);
  });
});
