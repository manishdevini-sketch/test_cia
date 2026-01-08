/**
 * Returns if a is a subset of b, meaning that all members of a are a member of b.
 * @param {[]} a
 * @param {[]} b
 * @returns {boolean}
 */
module.exports = function isSubsetOf(a, b) {
  return a.every((memberOfA) => b.includes(memberOfA));
};

