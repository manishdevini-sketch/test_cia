import { createSlice } from '@reduxjs/toolkit';
import { PreviousUploadsState } from 'src/@types/upload';

const CLEAN_COLUMN_NAMES_MAPPING = {
  id: 'ID',
  fileName: 'File Name',
  uploadedOn: 'Uploaded On',
  uploadedBy: 'Uploaded By',
  recordsCount: 'Records Count',
  status: 'Status',
};

const initialState: PreviousUploadsState = {
  activeColumns: ['fileName', 'uploadedOn', 'uploadedBy', 'recordsCount', 'status'],
  allCleanColumnNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
  },
  selectableColumns: ['fileName', 'uploadedOn', 'uploadedBy', 'recordsCount', 'status'],
};

const slice = createSlice({
  name: 'previousUploadsTable',
  initialState,
  reducers: {
    // update active columns
    updateActiveColumns(state, action) {
      const updateColumn = action.payload.columnName;
      let newColumns = Object.assign([], state.activeColumns);
      if (state.activeColumns.includes(updateColumn)) {
        newColumns = newColumns.filter((col) => col !== updateColumn);
      } else {
        newColumns.push(updateColumn);
      }
      state.activeColumns = newColumns;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { updateActiveColumns } = slice.actions;
