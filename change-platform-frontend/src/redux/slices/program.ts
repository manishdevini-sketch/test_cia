// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { fallbackProgramInsights, fallbackProgram } from 'src/fallback/cmp/program';

const initialState = {
  programInsights: fallbackProgramInsights,
  errorProgramInsights: '',
  program: fallbackProgram,
  errorProgram: '',
  errorCreateProgram: '',
  errorUpdateProgram: '',
  orgLevel3Filter: [],
  communicationsFiler: [],
  changeImpactFiler: [],
};

const slice = createSlice({
  name: 'program',
  initialState,
  reducers: {
    setProgramInsights(state, action) {
      state.programInsights = action.payload;
    },
    setErrorProgramInsights(state, action) {
      state.errorProgramInsights = action.payload;
    },
    setProgram(state, action) {
      state.program = action.payload;
    },
    setErrorProgram(state, action) {
      state.errorProgram = action.payload;
    },
    setErrorCreateProgram(state, action) {
      state.errorCreateProgram = action.payload;
    },
    setErrorUpdateProgram(state, action) {
      state.errorUpdateProgram = action.payload;
    },
    setOrgLevel3Filter(state, action) {
      state.orgLevel3Filter = action.payload;
    },
    setCommunicationsFiler(state, action) {
      state.communicationsFiler = action.payload;
    },
    setChangeImpactFiler(state, action) {
      state.changeImpactFiler = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  setProgramInsights,
  setErrorProgramInsights,
  setProgram,
  setErrorProgram,
  setErrorCreateProgram,
  setErrorUpdateProgram,
  setOrgLevel3Filter,
  setCommunicationsFiler,
  setChangeImpactFiler,
} = slice.actions;
