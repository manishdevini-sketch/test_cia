// types
import { IOption } from 'src/@types/option';

// utils
import applySort from 'src/utils/applySort';

export const formatOptions = (data, includeAll = false) => {
  const options: IOption[] = [];
  const uniqueOptions = {};

  if (data) {
    data.forEach((elem, index) => {
      if (elem) {
        if (!uniqueOptions[elem?.id]) {
          uniqueOptions[elem.id] = true;
          let objValue = {
            id: `${index}`,
            name: elem.name ?? '',
            value: elem.id,
          };

          if (includeAll) {
            objValue = {
              ...objValue,
              ...elem,
            };
          }

          options.push(objValue);
        }
      }
    });
  }

  return applySort(options, 'name', 'asc');
};
