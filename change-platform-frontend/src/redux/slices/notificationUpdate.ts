import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  message: '',
  errorMessage: '',
};

const slice = createSlice({
  name: 'notificationUpdate',
  initialState,
  reducers: {
    setMessage(state, action) {
      state.message = action.payload;
    },
    setErrorMessage(state, action) {
      state.errorMessage = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setMessage, setErrorMessage } = slice.actions;
