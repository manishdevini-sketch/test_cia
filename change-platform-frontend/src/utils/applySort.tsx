/* eslint-disable @typescript-eslint/ban-ts-comment */
import { SortDirection } from '@mui/material';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Document = Record<string, any>;

// TODO fix the ts errors here

function descendingComparator(a: Document, b: Document, sortBy: string): number {
  // When compared to something undefined, always returns false.
  // This means that if a field does not exist from either element ('a' or 'b') the return will be 0.
  const valueA = String(a[sortBy] ?? '').toLowerCase();
  const valueB = String(b[sortBy] ?? '').toLowerCase();

  if (valueB < valueA) {
    return -1;
  }

  if (valueB > valueA) {
    return 1;
  }

  return 0;
}

function getComparator(sortDir: SortDirection, sortBy: string) {
  return sortDir === 'desc'
    ? (a: Document, b: Document) => descendingComparator(a, b, sortBy)
    : (a: Document, b: Document) => -descendingComparator(a, b, sortBy);
}

export default function applySort<T = Document>(
  documents: T[],
  sortBy: string,
  sortDir: SortDirection
): T[] {
  const comparator = getComparator(sortDir, sortBy);
  const stabilizedThis = documents.map((el, index) => [el, index]);

  stabilizedThis.sort((a, b) => {
    // @ts-expect-error
    const newOrder = comparator(a[0], b[0]);

    if (newOrder !== 0) {
      return newOrder;
    }

    // @ts-ignore
    return a[1] - b[1];
  });

  // @ts-ignore
  return stabilizedThis.map((el) => el[0]);
}
