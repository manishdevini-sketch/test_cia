// Redux
import { createSlice } from '@reduxjs/toolkit';

// @types
import { ProgramStakeholderTableState } from 'src/@types/stakeholder';

// fallback
import { fallbackStakeholderTable } from 'src/fallback/cmp/stakeholder';

const CLEAN_COLUMN_NAMES_MAPPING = {
  id: 'ID',
  stakeholder: 'Name',
  noOfEmployees: '# of employees',
  influence: 'Influence',
  impact: 'Involvement',
  ciPeople: 'DOI People',
  ciProcess: 'DOI Process',
  ciTechnology: 'DOI Technology',
  orgLevel1: 'Organization',
  orgLevel2: 'Business area',
  orgLevel3: 'Sub-business area',
  personas: 'Persona',
  description: 'Description',
  motValueDrivers: 'Motivations and value drivers',
  barriers: 'Concerns and barriers',
  location1: 'Location 1',
  location2: 'Location 2',
  location3: 'Location 3',
  link: 'TGPS Link',
  zoneMap: 'Change readiness',
  noOfLinkedCI: '# of change impacts',
  noOfLinkedComms: '# of planned comms',
  workstreams: 'Workstreams',
  teamPerformance: 'Team performance',
  projectName: 'Project',
};

const defaultColumns = [
  'stakeholder',
  'projectName',

  'ciPeople',
  'ciProcess',
  'ciTechnology',
  'location3',
  'noOfLinkedComms',
  'noOfLinkedCI',
];

const initialState: ProgramStakeholderTableState = {
  defaultColumns,
  activeColumns: defaultColumns,
  allCleanAttributeNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
  },
  allCleanColumnNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
    ciPeople: 'Degree of impact: People',
    ciProcess: 'Degree of impact: Process',
    ciTechnology: 'Degree of impact: Technology',
  },
  selectableColumns: [
    'noOfEmployees',
    'orgLevel1',
    'orgLevel2',
    'orgLevel3',
    'stakeholder',
    'location1',
    'location2',
    'location3',
    'influence',
    'personas',
    'impact',
    'ciPeople',
    'ciProcess',
    'ciTechnology',
    'zoneMap',
    'workstreams',
    'noOfLinkedCI',
    'noOfLinkedComms',
    'projectName',
  ],
  stakeholderTable: fallbackStakeholderTable,
  errorStakeholderTable: '',
  programStakeholderTableConfig: undefined,
};

const slice = createSlice({
  name: 'programStakeholderTable',
  initialState,
  reducers: {
    updateActiveColumns(state, action) {
      const newColumns = action.payload;
      return {
        ...state,
        activeColumns: newColumns,
      };
    },
    setDefaultActiveColoum(state, action) {
      state.defaultColumns = action.payload;
    },
    setStakeholderTable(state, action) {
      state.stakeholderTable = action.payload;
    },
    setErrorStakeholderTable(state, action) {
      state.errorStakeholderTable = action.payload;
    },
    updateProgramColumnNames(state, action) {
      const newColumnNames = action.payload;
      state.allCleanColumnNamesMapping = {
        ...CLEAN_COLUMN_NAMES_MAPPING,
        orgLevel1: newColumnNames.value.level01,
        orgLevel2: newColumnNames.value.level02,
        orgLevel3: newColumnNames.value.level03,
        location1: newColumnNames.value.location1,
        location2: newColumnNames.value.location2,
        location3: newColumnNames.value.location3,
      };
    },
    setProgramStakeholderTableConfig(state, action) {
      state.programStakeholderTableConfig = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  updateActiveColumns,
  setDefaultActiveColoum,
  setStakeholderTable,
  setErrorStakeholderTable,
  updateProgramColumnNames,
  setProgramStakeholderTableConfig,
} = slice.actions;
