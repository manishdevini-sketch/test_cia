import { createSlice } from '@reduxjs/toolkit';
import { fallbackProjects } from 'src/fallback/cmp/projects';

const initialState = {
  projects: fallbackProjects,
  errorProjects: '',
};

const slice = createSlice({
  name: 'projects',
  initialState,
  reducers: {
    setProjects(state, action) {
      state.projects = action.payload;
    },
    setErrorProjects(state, action) {
      state.errorProjects = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setProjects, setErrorProjects } = slice.actions;
