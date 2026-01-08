import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Per US #17911, default value for switch is on
  isExpertViewEnabled: true,
};

const expertViewSlice = createSlice({
  name: 'expertView',
  initialState,
  reducers: {
    /**
     * Toggles the switch state.
     *
     * @param {object} state - The current state object.
     * @return {void} This function does not return anything.
     */
    toggleExpertView: (state) => {
      state.isExpertViewEnabled = !state.isExpertViewEnabled;
    },
  },
});

// Export the reducer and actions
export const { toggleExpertView } = expertViewSlice.actions;
export default expertViewSlice.reducer;
