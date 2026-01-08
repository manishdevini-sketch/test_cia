import { useEffect, useRef } from 'react';

/**
 * A custom useEffect hook that only triggers on updates, not on initial mount
 * @param {Function} effect
 * @param {Array<any>} dependencies
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const useUpdateEffect = (effect: () => void, dependencies: any[] = []) => {
  const isInitialMount = useRef(true);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;

      return undefined;
    }

    return effect();
  }, dependencies);
};
