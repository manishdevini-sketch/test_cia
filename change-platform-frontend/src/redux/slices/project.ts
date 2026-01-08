import { createSlice } from '@reduxjs/toolkit';
import { fallbackProject, fallbackProjectInsights } from 'src/fallback/cmp/projects';

const initialState = {
  project: fallbackProject,
  projectInsights: fallbackProjectInsights,
  errorCreateProject: '',
  errorProject: '',
  errorUpdateProject: '',
  errorProjectInsights: '',
};

const slice = createSlice({
  name: 'project',
  initialState,
  reducers: {
    setProject(state, action) {
      state.project = action.payload;
    },
    setProjectInsights(state, action) {
      state.projectInsights = action.payload;
    },
    setErrorProject(state, action) {
      state.errorProject = action.payload;
    },
    setErrorProjectInsights(state, action) {
      state.errorProjectInsights = action.payload;
    },
    setErrorCreateProject(state, action) {
      state.errorCreateProject = action.payload;
    },
    setErrorUpdateProject(state, action) {
      state.errorUpdateProject = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  setProject,
  setProjectInsights,
  setErrorProject,
  setErrorProjectInsights,
  setErrorCreateProject,
  setErrorUpdateProject,
} = slice.actions;
