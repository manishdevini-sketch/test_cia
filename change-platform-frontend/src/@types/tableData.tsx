export interface CommonStateProps {
  defaultColumns?: string[];
  activeColumns: string[];
  selectableColumns: string[];
  allCleanColumnNamesMapping: object;
}

export interface CommonItemProps {
  id: string;
}
