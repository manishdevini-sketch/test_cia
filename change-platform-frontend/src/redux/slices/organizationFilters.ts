// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackOrganizationOptions } from 'src/fallback/cmp/organization-filters';

const initialState = {
  organizationOptions: fallbackOrganizationOptions,
  errorOrganizationOptions: '',
};

const slice = createSlice({
  name: 'organizationFilters',
  initialState,
  reducers: {
    setOrganizationOptions(state, action) {
      state.organizationOptions = action.payload;
    },
    setErrorOrganizationOptions(state, action) {
      state.errorOrganizationOptions = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setOrganizationOptions, setErrorOrganizationOptions } = slice.actions;
