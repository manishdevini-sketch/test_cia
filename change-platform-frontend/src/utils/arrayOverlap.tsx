function arrayOverlap(arr1: string[], arr2: string[]): string[] {
  // returns the intersection of two string arrays
  return arr1.filter((val1) => arr2.find((val2) => val1 === val2));
}

export default arrayOverlap;
