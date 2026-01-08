type ObjectWithKeys = Record<string, any>;

export const checkRequiredKeys = (obj: ObjectWithKeys, requiredKeys: string[]) =>
  requiredKeys.every((key) => obj[key] && obj[key].length !== 0);

export const checkSomeRequiredKeys = (
  obj: ObjectWithKeys,
  requiredKeys: string[],
  exceptions?: string[]
) => {
  const keysToCheck = requiredKeys.filter((key) => !exceptions?.includes(key));
  return keysToCheck.some((key) => obj[key] && obj[key].length !== 0);
};
