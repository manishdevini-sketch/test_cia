// types
import { IOption } from 'src/@types/option';
import { Locations } from 'src/validator/referenceData';

// utils
import applySort from 'src/utils/applySort';
import { formatOptions } from 'src/utils/formatOptions';

/**
 * Reduces a nested list of Locations into a flat IOption[]. For each Location, only the deepest level is considered.
 * @param  {Locations} locations A list of Locations with nullable levels 2 and 3.
 * @return {IOption[]} Flat Array, alphabetically sorted by name.
 */
export const destructureLocations = (locations: Locations) => {
  const options: IOption[] = [];
  const uniqueOptions = {};

  locations?.forEach((elem, index) => {
    if (elem.level2) {
      // If lvl2 array exists, loop through it
      elem.level2.forEach((lvl2Elem, lvl2Index) => {
        // Check if lvl3 array exists
        if (lvl2Elem.level3) {
          // If lvl3 array exists, loop through it
          lvl2Elem.level3.forEach((lvl3Elem, lvl3Index) => {
            if (!uniqueOptions[lvl3Elem.name]) {
              uniqueOptions[lvl3Elem.name] = true;
              options.push({
                id: `${index}.${lvl2Index}.${lvl3Index}`,
                name: lvl3Elem.name ?? '',
                value: lvl3Elem.id,
              });
            }
          });
        } else if (!uniqueOptions[lvl2Elem.name]) {
          // If lvl3 array does not exist
          uniqueOptions[lvl2Elem.name] = true;
          options.push({
            id: `${index}.${lvl2Index}`,
            name: lvl2Elem.name ?? '',
            value: lvl2Elem.id,
          });
        }
      });
    } else if (!uniqueOptions[elem.name]) {
      // If lvl2 array does not exist
      uniqueOptions[elem.name] = true;
      options.push({
        id: `${index}`,
        name: elem.name ?? '',
        value: elem.id,
      });
    }
  });
  return applySort(options, 'name', 'asc');
};

export const destructureLocationsByLevel = (locations: Locations, level: number) => {
  const level1 = locations;
  const level2 = locations?.flatMap((elem) => elem?.level2);
  const level3 = level2?.flatMap((elem) => elem?.level3);

  switch (level) {
    case 3:
      return formatOptions(level3);

    case 2:
      return formatOptions(level2);

    case 1:
    default:
      return formatOptions(level1);
  }
};
