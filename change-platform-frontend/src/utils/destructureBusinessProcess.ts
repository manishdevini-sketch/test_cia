// types
import { IOption } from 'src/@types/option';
import { BusinessProcessHierarchies } from 'src/validator/referenceData';

// utils
import applySort from 'src/utils/applySort';
import { formatOptions } from 'src/utils/formatOptions';

export const destructureBusinessProcess = (businessProcess: BusinessProcessHierarchies) => {
  const options: IOption[] = [];
  const uniqueOptions = {};

  businessProcess?.map((elem, index) => {
    if (elem.bph2) {
      elem.bph2.map((bph2Elem, index) => {
        if (bph2Elem.bph3) {
          bph2Elem.bph3.map((bph3Elem, bph3Index) => {
            if (!uniqueOptions[bph3Elem.name]) {
              uniqueOptions[bph3Elem.name] = true;
              options.push({
                id: `${index}.${bph3Index}`,
                name: bph3Elem.name ?? '',
                value: bph3Elem.id,
              });
            }
          });
        } else if (!uniqueOptions[bph2Elem.name]) {
          uniqueOptions[bph2Elem.name] = true;
          options.push({
            id: `${index}`,
            name: bph2Elem.name ?? '',
            value: bph2Elem.id,
          });
        }
      });
    } else if (!uniqueOptions[elem.name]) {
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

export const destructureBusinessProcessByLevel = (
  businessProcess: BusinessProcessHierarchies,
  level: number
) => {
  const level1 = businessProcess;
  const level2 = businessProcess?.flatMap((elem) => elem?.bph2);
  const level3 = level2?.flatMap((elem) => elem?.bph3);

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
