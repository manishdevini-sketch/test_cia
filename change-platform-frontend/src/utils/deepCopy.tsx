/* eslint-disable @typescript-eslint/no-explicit-any */
export default function deepCopy(obj: any): any {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (obj instanceof Date) {
    return new Date(obj.getTime());
  }

  if (Array.isArray(obj)) {
    return obj.map((item) => deepCopy(item));
  }

  if (obj instanceof Object) {
    return Object.keys(obj).reduce((accum: any, key) => {
      const newAccum = { ...accum };
      newAccum[key] = deepCopy(obj[key]);
      return newAccum;
    }, {});
  }

  return obj;
}
