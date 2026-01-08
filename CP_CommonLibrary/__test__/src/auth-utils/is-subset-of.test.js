const isSubsetOf = require('../../../src/auth-utils/is-subset-of');

describe('isSubsetOf', () => {
  test('returns true if every member of a is in b', () => {
    const a = [1, 2, 3];
    const b = [0, 1, 2, 3, 4];
    expect(isSubsetOf(a, b)).toBe(true);
  });

  test('returns false if some members of a are not in b', () => {
    const a = [0, 1, 2, 3, 4];
    const b = [1, 2, 3];
    expect(isSubsetOf(a, b)).toBe(false);
  });

  test('returns true if all members of a in b', () => {
    const a = ['member'];
    const b = ['member'];
    expect(isSubsetOf(a, b)).toBe(true);
  });
});

