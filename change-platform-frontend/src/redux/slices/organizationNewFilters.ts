// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackOrganizationOptionsNew } from 'src/fallback/cmp/organizationNewFilters';

const initialState = {
  organizationOptionsNew: fallbackOrganizationOptionsNew,
  errorOrganizationOptionsNew: '',
};

const slice = createSlice({
  name: 'organizationFiltersNew',
  initialState,
  reducers: {
    setOrganizationOptionsNew(state, action) {
      state.organizationOptionsNew = action.payload;
    },
    setErrorOrganizationOptionsNew(state, action) {
      state.errorOrganizationOptionsNew = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setOrganizationOptionsNew, setErrorOrganizationOptionsNew } = slice.actions;
