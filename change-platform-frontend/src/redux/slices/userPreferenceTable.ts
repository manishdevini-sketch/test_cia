// redux
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  userPreferenceTableData: null,
  errorUserPreferenceTableData: '',
};

const slice = createSlice({
  name: 'userPreferenceTable',
  initialState,
  reducers: {
    setUserPreferenceTableData(state, action) {
      state.userPreferenceTableData = action.payload;
    },
    setErrorUserPreferenceTableData(state, action) {
      state.errorUserPreferenceTableData = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setUserPreferenceTableData, setErrorUserPreferenceTableData } = slice.actions;
