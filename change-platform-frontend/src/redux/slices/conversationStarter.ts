import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  showHelpSection: false,
  isCardFocused: false,
};

const slice = createSlice({
  name: 'conversationStarter',
  initialState,
  reducers: {
    setShowHelpSection(state, action) {
      state.showHelpSection = action.payload;
    },
    setIsCardFocused(state, action) {
      state.isCardFocused = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setShowHelpSection, setIsCardFocused } = slice.actions;
