import { SortDirection } from '@mui/material';

export function getNextSortDirDisplay(newSortDir: SortDirection) {
  if (newSortDir === 'asc') {
    return 'ascending';
  }
  if (newSortDir === 'desc') {
    return 'descending';
  }
  return 'initial';
}
