// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackYears } from 'src/fallback/cmp/years';

const initialState = {
  years: fallbackYears,
  errorYears: '',
};

const slice = createSlice({
  name: 'years',
  initialState,
  reducers: {
    setYears(state, action) {
      state.years = action.payload;
    },
    setErrorYears(state, action) {
      state.errorYears = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setYears, setErrorYears } = slice.actions;
