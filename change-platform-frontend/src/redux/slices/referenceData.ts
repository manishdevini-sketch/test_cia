import { createSlice } from '@reduxjs/toolkit';
import { fallbackReferenceData } from 'src/fallback/cmp/referenceData';

const initialState = {
  referenceData: fallbackReferenceData,
  errorReferenceData: '',
  orgLevels: [],
};

const slice = createSlice({
  name: 'referenceData',
  initialState,
  reducers: {
    setReferenceData(state, action) {
      state.referenceData = action.payload;
    },
    setErrorReferenceData(state, action) {
      state.errorReferenceData = action.payload;
    },
    setOrganizationLevels(state, action) {
      state.orgLevels = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setReferenceData, setErrorReferenceData, setOrganizationLevels } = slice.actions;
