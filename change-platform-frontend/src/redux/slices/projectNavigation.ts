// redux
import { createSlice } from '@reduxjs/toolkit';

// types
import { NavigationCategory } from 'src/@types/navigation';

const initialDisabledState = {
  [NavigationCategory.Stakeholder]: false,
  [NavigationCategory.ChangeImpacts]: false,
  [NavigationCategory.Communications]: false,
};

const initialState = {
  isPageDisabled: initialDisabledState,
  isLoaded: false,
};

const slice = createSlice({
  name: 'projectNavigation',
  initialState,
  reducers: {
    setIsPageDisabled(state, action) {
      const { key, value } = action.payload;
      state.isPageDisabled[key] = value;
    },
    setIsLoaded(state, action) {
      state.isLoaded = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setIsPageDisabled, setIsLoaded } = slice.actions;
