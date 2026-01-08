// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackOrganizationOption } from 'src/fallback/cmp/organizationFilter';

const initialState = {
  organizationOption: fallbackOrganizationOption,
  errorOrganizationOption: '',
};

const slice = createSlice({
  name: 'organizationFilter',
  initialState,
  reducers: {
    setOrganizationOption(state, action) {
      state.organizationOption = action.payload;
    },
    setErrorOrganizationOption(state, action) {
      state.errorOrganizationOption = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setOrganizationOption, setErrorOrganizationOption } = slice.actions;
