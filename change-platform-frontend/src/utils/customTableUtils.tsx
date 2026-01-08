import { sortOrderAssertedInvention } from 'src/constants/commonValues';

export const getMaxLocationLevel = (data: any) => {
  let maxLevel = 0;
  data?.length &&
    data?.forEach((item) => {
      if (item.locations && item.locations.length > 0) {
        const currentMaxLevel = Math.max(...item.locations.map((location) => location.level));
        if (currentMaxLevel > maxLevel) {
          maxLevel = currentMaxLevel;
        }
      }
    });

  return maxLevel; // Return the maximum level found
};

export const getSortedAssignedInterventions = (array: any) => {
  const orderedArray: string[] = [];
  sortOrderAssertedInvention.map((val) => {
    if (array.includes(val)) {
      orderedArray.push(val);
    }
  });
  return orderedArray;
};
