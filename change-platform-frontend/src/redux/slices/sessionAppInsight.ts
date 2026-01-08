// redux
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  appInsightSession: {
    sessionId: '',
    userInfoId: '',
  },
};

const slice = createSlice({
  name: 'appInsightSession',
  initialState,
  reducers: {
    setAppInsightSession(state, action) {
      state.appInsightSession = action.payload;
    },
    setAppInsightSessionDefault(state, action) {
      state.appInsightSession = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setAppInsightSession, setAppInsightSessionDefault } = slice.actions;
