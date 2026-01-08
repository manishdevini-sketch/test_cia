// redux
import { createSlice } from '@reduxjs/toolkit';

interface appState {
  isSecondarySubNavbarVisible: boolean;
}

export const initialState: appState = {
  isSecondarySubNavbarVisible: false,
};

const slice = createSlice({
  name: 'appState',
  initialState,
  reducers: {
    setIsSecondarySubNavbarVisible(state, action) {
      state.isSecondarySubNavbarVisible = action.payload;
    },
  },
});

export const { setIsSecondarySubNavbarVisible } = slice.actions;

export default slice.reducer;
