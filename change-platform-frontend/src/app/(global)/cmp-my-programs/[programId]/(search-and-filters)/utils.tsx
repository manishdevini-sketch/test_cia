import { SortDirection } from '@mui/material';
import { FilterOptions } from 'src/stories/components/DropdownButton/DropdownElement';

// helper function that returns mapping object from all id: [targetKey]
export const mapOptionIdTo = (options: FilterOptions[], targetKey: string) =>
  options.reduce((acc, group) => {
    const newAcc = { ...acc }; // Create a new object and assign properties of 'acc' to it
    group.options.forEach((option) => {
      newAcc[option.id] = option[targetKey]; // Modify properties of the new object
    });
    return newAcc;
  }, {});

export function getNewSortDir(sortCol: string, sortDir: SortDirection, columnName: string) {
  const nextDir = {
    desc: 'asc' as SortDirection,
    asc: 'desc' as SortDirection,
  };
  if (columnName === sortCol) {
    return nextDir[sortDir as string] ?? 'asc';
  }
  return sortDir;
}
