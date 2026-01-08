// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackFeedback } from 'src/fallback/cmp/feedback';

const initialState = {
  feedback: fallbackFeedback,
  errorFeedback: '',
};

const slice = createSlice({
  name: 'feedback',
  initialState,
  reducers: {
    setFeedback(state, action) {
      state.feedback = action.payload;
    },
    setErrorFeedback(state, action) {
      state.errorFeedback = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setFeedback, setErrorFeedback } = slice.actions;
