// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackPrograms, fallbackProgramsProjects } from 'src/fallback/cmp/program';

const initialState = {
  programs: fallbackPrograms,
  errorPrograms: '',
  programsProjects: fallbackProgramsProjects,
  errorProgramsProjects: '',
};

const slice = createSlice({
  name: 'programs',
  initialState,
  reducers: {
    setPrograms(state, action) {
      state.programs = action.payload;
    },
    setErrorPrograms(state, action) {
      state.errorPrograms = action.payload;
    },
    setProgramsProjects(state, action) {
      state.programsProjects = action.payload;
    },
    setErrorProgramsProjects(state, action) {
      state.errorProgramsProjects = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setPrograms, setErrorPrograms, setProgramsProjects, setErrorProgramsProjects } =
  slice.actions;
