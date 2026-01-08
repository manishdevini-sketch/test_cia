// redux
import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isMouseEntered: false,
};

const slice = createSlice({
  name: 'mainNavigation',
  initialState,
  reducers: {
    setIsMouseEntered(state, action) {
      state.isMouseEntered = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setIsMouseEntered } = slice.actions;
