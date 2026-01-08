// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackClientLabel } from 'src/fallback/cmp/clientLabel';

const initialState = {
  clientLabel: fallbackClientLabel,
  errorClientLabel: '',
};

const slice = createSlice({
  name: 'clientLabel',
  initialState,
  reducers: {
    setClientLabel(state, action) {
      state.clientLabel = action.payload;
    },
    setErrorClientLabel(state, action) {
      state.errorClientLabel = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setClientLabel, setErrorClientLabel } = slice.actions;
