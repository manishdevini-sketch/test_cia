// Redux
import { createSlice } from '@reduxjs/toolkit';

// @types
import { StakeholderState } from 'src/@types/stakeholder';

// fallback
import {
  fallbackStakeholderTable,
  fallbackProjectStakeholderPrioritization,
  fallbackProgramStakeholderPrioritization,
  fallbackStakeholderDetails,
  fallbackStakeholderDeleteValidation,
  fallbackStakeholderDeleteReassign,
  fallbackRecommendations,
} from 'src/fallback/cmp/stakeholder';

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
  projectName: 'Projects',
};

const defaultColumns = [
  'stakeholder',

  'ciPeople',
  'ciProcess',
  'ciTechnology',
  'location3',
  'noOfLinkedComms',
  'noOfLinkedCI',
];

const initialState: StakeholderState = {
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
    'stakeholder',
    'noOfEmployees',
    'orgLevel1',
    'orgLevel2',
    'orgLevel3',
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
  ],
  projectStakeholderInsights: undefined,
  errorProjectStakeholderInsights: '',
  programStakeholderInsights: undefined,
  errorProgramStakeholderInsights: '',
  stakeholderTable: fallbackStakeholderTable,
  errorStakeholderTable: '',
  stakeholderPrioritization: fallbackProjectStakeholderPrioritization,
  programStakeholderPrioritization: fallbackProgramStakeholderPrioritization,
  errorStakeholderPrioritization: '',
  errorProgramStakeholderPrioritization: '',
  stakeholderDetails: fallbackStakeholderDetails,
  errorStakeholderDetails: '',
  errorDeleteStakeholder: '',
  deleteValidationStakeholder: fallbackStakeholderDeleteValidation,
  errorDeleteValidationStakeholder: '',
  deleteReassignStakeholder: fallbackStakeholderDeleteReassign,
  errorDeleteReassignStakeholder: '',
  recommendations: fallbackRecommendations,
  errorRecommendations: '',
  insightStakeholder: '',
  stakeholderTableConfig: undefined,
  projectStakeholderInsightsNeedsAttention: undefined,
  projectStakeholderInsightsMostImpact: undefined,
  errorProjectStakeholderInsightsNeedsAttention: '',
  errorProjectStakeholderInsightsMostImpact: '',
  programStakeholderInsightsNeedsAttention: undefined,
  programStakeholderInsightsMostImpact: undefined,
  errorProgramStakeholderInsightsNeedsAttention: '',
  errorProgramStakeholderInsightsMostImpact: '',
};

const slice = createSlice({
  name: 'stakeholder',
  initialState,
  reducers: {
    // update active columns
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
    setProjectStakeholderInsights(state, action) {
      state.projectStakeholderInsights = action.payload;
    },
    setProjectStakeholderInsightsNeedsAttention(state, action) {
      state.projectStakeholderInsightsNeedsAttention = action.payload;
    },
    setProjectStakeholderInsightsMostImpact(state, action) {
      state.projectStakeholderInsightsMostImpact = action.payload;
    },
    setErrorProjectStakeholderInsights(state, action) {
      state.errorProjectStakeholderInsights = action.payload;
    },
    setErrorProjectStakeholderInsightsNeedsAttention(state, action) {
      state.errorProjectStakeholderInsightsNeedsAttention = action.payload;
    },
    setErrorProjectStakeholderInsightsMostImpact(state, action) {
      state.errorProjectStakeholderInsightsMostImpact = action.payload;
    },
    setProgramStakeholderInsights(state, action) {
      state.programStakeholderInsights = action.payload;
    },
    setErrorProgramStakeholderInsights(state, action) {
      state.errorProgramStakeholderInsights = action.payload;
    },
    setProgramStakeholderInsightsMostImpact(state, action) {
      state.programStakeholderInsightsMostImpact = action.payload;
    },
    setProgramStakeholderInsightsNeedsAttention(state, action) {
      state.programStakeholderInsightsNeedsAttention = action.payload;
    },
    setErrorProgramStakeholderInsightsMostImpact(state, action) {
      state.errorProgramStakeholderInsightsMostImpact = action.payload;
    },
    setErrorProgramStakeholderInsightsNeedsAttention(state, action) {
      state.errorProgramStakeholderInsightsNeedsAttention = action.payload;
    },
    setStakeholderTable(state, action) {
      state.stakeholderTable = action.payload;
    },
    setErrorStakeholderTable(state, action) {
      state.errorStakeholderTable = action.payload;
    },
    setPrioritizationGraph(state, action) {
      state.stakeholderPrioritization = action.payload;
    },
    setProgramPrioritizationGraph(state, action) {
      state.programStakeholderPrioritization = action.payload;
    },
    setErrorPrioritizationGraph(state, action) {
      state.errorStakeholderPrioritization = action.payload;
    },
    setErrorProgramPrioritizationGraph(state, action) {
      state.errorProgramStakeholderPrioritization = action.payload;
    },
    setStakeholderDetails(state, action) {
      state.stakeholderDetails = action.payload;
    },
    setErrorStakeholderDetails(state, action) {
      state.errorStakeholderDetails = action.payload;
    },
    setErrorDeleteStakeholder(state, action) {
      state.errorDeleteStakeholder = action.payload;
    },
    setDeleteValidationStakeholder(state, action) {
      state.deleteValidationStakeholder = action.payload;
    },
    setErrorDeleteValidationStakeholder(state, action) {
      state.errorDeleteValidationStakeholder = action.payload;
    },
    setDeleteReassignStakeholder(state, action) {
      state.deleteReassignStakeholder = action.payload;
    },
    setErrorDeleteReassignStakeholder(state, action) {
      state.errorDeleteReassignStakeholder = action.payload;
    },
    setRecommendations(state, action) {
      state.recommendations = action.payload;
    },
    setErrorRecommendations(state, action) {
      state.errorRecommendations = action.payload;
    },
    setInsightSelectedStakeholder(state, action) {
      state.insightStakeholder = action.payload;
    },
    updateProjectColumnNames(state, action) {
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
    setStakeholderTableConfig(state, action) {
      state.stakeholderTableConfig = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  updateActiveColumns,
  setDefaultActiveColoum,
  setProjectStakeholderInsights,
  setProjectStakeholderInsightsMostImpact,
  setProjectStakeholderInsightsNeedsAttention,
  setErrorProjectStakeholderInsights,
  setErrorProjectStakeholderInsightsMostImpact,
  setErrorProjectStakeholderInsightsNeedsAttention,
  setProgramStakeholderInsights,
  setProgramStakeholderInsightsMostImpact,
  setProgramStakeholderInsightsNeedsAttention,
  setErrorProgramStakeholderInsights,
  setErrorProgramStakeholderInsightsMostImpact,
  setErrorProgramStakeholderInsightsNeedsAttention,
  setStakeholderTable,
  setErrorStakeholderTable,
  setPrioritizationGraph,
  setProgramPrioritizationGraph,
  setErrorPrioritizationGraph,
  setErrorProgramPrioritizationGraph,
  setStakeholderDetails,
  setErrorStakeholderDetails,
  setErrorDeleteStakeholder,
  setDeleteValidationStakeholder,
  setErrorDeleteValidationStakeholder,
  setDeleteReassignStakeholder,
  setErrorDeleteReassignStakeholder,
  setRecommendations,
  setErrorRecommendations,
  setInsightSelectedStakeholder,
  updateProjectColumnNames,
  setStakeholderTableConfig,
} = slice.actions;
