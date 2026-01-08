// redux
import { createSlice } from '@reduxjs/toolkit';

// @types
import { ChangeImpactState } from 'src/@types/changeImpact';

// fallback
import {
  ciFallbackProgramProjectInsights,
  ciSummaryFallback,
  ciFallbackTable,
  fallbackCIStakeholderGroupPerception,
  ciFallbackDetail,
  ciFallbackProgramInsights,
} from 'src/fallback/cmp/changeImpacts';

const CLEAN_COLUMN_NAMES_MAPPING = {
  title: 'Title',
  id: 'ID',
  changeimpactId: 'Impact ID',
  startDate: 'Start date',
  endDate: 'End date',
  changeImpactStatus: 'Change impact status',
  changeImpactState: 'Change impact state',
  owner: 'Owners',
  creator: 'Creator',
  stakeholderGroups: 'Stakeholder groups',
  numCommsPlanned: '# of planned comms',
  degreeOfImpactPeople: 'DOI People',
  CultureBehavior: 'DOI People: Culture and behavior',
  EmployeeExperience: 'DOI People: Employee experience',
  InclusioAndDiversity: 'DOI People: Inclusion and diversity',
  Leadership: 'DOI People: Leadership',
  LearningSkilling: 'DOI SC: Learning and skilling',
  degreeOfImpactTechnology: 'DOI Technology',
  DataAnalytics: 'DOI Technology: Data and analytics',
  InsightsReporting: 'DOI Technology: Insights and reporting',
  Security: 'DOI Technology: Security',
  SystemPlatform: 'DOI Technology: Systems and platforms',
  ToolsTemplate: 'DOI Technology: Tools and templates',
  riskLevel: 'Risk level',
  workstreams: 'Workstreams',
  projectDependencies: 'Project dependencies',
  location1: 'Location 1',
  location2: 'Location 2',
  location3: 'Location 3',
  degreeOfImpactProcess: 'DOI Process',
  Governance: 'DOI Process: Governance',
  OperationalModel: 'DOI Process: Operating model',
  OrgDesign: 'DOI Process: Organizational design',
  ProcessProcedures: 'DOI Process: Process and procedures',
  RolesResponsibilities: 'DOI Process: Roles and responsibilities',
  Sustainability: 'DOI Process: Sustainability',
  WaysOfWorking: 'DOI Process: Ways of working',
  riskLikelihood: 'Risk Likelihood',
  assignedInterventions: 'Assigned Interventions',
  businessProcessLevel1: 'Business process 1',
  businessProcessLevel2: 'Business process 2',
  businessProcessLevel3: 'Business process 3',
  notes: 'Notes',
  level01: 'Organization',
  level02: 'Business areas',
  level03: 'Sub-business areas',
  PersonaName: 'Persona',
};
const defaultColumns = [
  'title',
  'changeimpactId',
  'stakeholderGroups',
  'degreeOfImpactPeople',
  'degreeOfImpactProcess',
  'degreeOfImpactTechnology',
  'location3',
  'owner',
  'startDate',
];

const initialState: ChangeImpactState = {
  defaultColumns,
  activeColumns: defaultColumns,
  allCleanAttributeNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
  },
  allCleanColumnNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
    projectDependencies: 'Project dependencies',
    degreeOfImpactPeople: 'DOI People',
    degreeOfImpactTechnology: 'DOI Technology',
    degreeOfImpactProcess: 'DOI Process',
  },
  selectableColumns: [
    'changeimpactId',
    'startDate',
    'endDate',
    'changeImpactStatus',
    'changeImpactState',
    'title',
    'owner',
    'stakeholderGroups',
    'numCommsPlanned',
    'degreeOfImpactPeople',
    'CultureBehavior',
    'EmployeeExperience',
    'InclusioAndDiversity',
    'Leadership',
    'LearningSkilling',
    'degreeOfImpactTechnology',
    'DataAnalytics',
    'InsightsReporting',
    'Security',
    'SystemPlatform',
    'ToolsTemplate',
    'riskLevel',
    'workstreams',
    'projectDependencies',
    'location1',
    'location2',
    'location3',
    'level01',
    'level02',
    'level03',
    'degreeOfImpactProcess',
    'Governance',
    'OperationalModel',
    'OrgDesign',
    'ProcessProcedures',
    'RolesResponsibilities',
    'Sustainability',
    'WaysOfWorking',
    'riskLikelihood',
    'assignedInterventions',
    'businessProcessLevel1',
    'businessProcessLevel2',
    'businessProcessLevel3',
    'PersonaName',
  ],
  ciDetail: ciFallbackDetail,
  changeImpactTable: ciFallbackTable,
  errorChangeImpactTable: '',
  ciProjectInsights: ciFallbackProgramProjectInsights,
  errorCIProjectInsights: '',
  ciProgramInsights: ciFallbackProgramInsights,
  errorCIProgramInsights: '',
  errorCIDownloadData: '',
  overAllCISummary: ciSummaryFallback,
  errorCISummary: '',
  ciStakeholderGroupPerception: fallbackCIStakeholderGroupPerception,
  errorCIStakeholderGroupPerception: '',
  errorCIBatchDelete: '',
  errorCreateChangeImpact: '',
  errorUpdateChangeImpact: '',
  errorCIDetail: '',
  aiGeneratedData: {},
  personaPopupData: [],
  changeImpactTableConfig: undefined,
  programChangeImpactTableConfig: undefined,
  ciInsightMonthName: 'This month',
};
const slice = createSlice({
  name: 'changeImpact',
  initialState,
  reducers: {
    // update active columns
    updateActiveColumns(state, action) {
      state.activeColumns = action.payload;
    },
    setDefaultActiveColumns(state) {
      state.activeColumns = initialState.activeColumns;
    },
    updateChangeImpactTableData: (state, action) => {
      if (state.changeImpactTable) {
        state.changeImpactTable = action.payload;
      }
    },
    updateColumnNames(state, action) {
      const newColumnName = action.payload;
      state.allCleanColumnNamesMapping = {
        ...CLEAN_COLUMN_NAMES_MAPPING,
        stakeholderGroups: newColumnName.value.level04, // stakeholder groups
        location1: newColumnName.value.location1,
        location2: newColumnName.value.location2,
        location3: newColumnName.value.location3,
        level01: newColumnName.value.level01, // organization
        level02: newColumnName.value.level02, // business areas
        level03: newColumnName.value.level03, // sub-business areas
        businessProcessLevel1: newColumnName.value.processLevel1,
        businessProcessLevel2: newColumnName.value.processLevel2,
        businessProcessLevel3: newColumnName.value.processLevel3,
      };
    },
    setChangeImpactsTable(state, action) {
      const data = action.payload.map((item: any) => {
        if (item.changeImpactState === null) {
          item.changeImpactState = '—';
        }
        return item;
      });

      state.changeImpactTable = data;
    },
    setErrorChangeImpactsTable(state, action) {
      state.errorChangeImpactTable = action.payload;
    },
    setCIProjectInsights(state, action) {
      state.ciProjectInsights = action.payload;
    },
    setCIProgramInsights(state, action) {
      state.ciProgramInsights = action.payload;
    },
    setCIDetail(state, action) {
      state.ciDetail = action.payload;
    },
    setErrorCIProjectInsights(state, action) {
      state.errorCIProjectInsights = action.payload;
    },
    setErrorCIProgramInsights(state, action) {
      state.errorCIProgramInsights = action.payload;
    },
    setErrorCIDownloadData(state, action) {
      state.errorCIDownloadData = action.payload;
    },
    setCISummary(state, action) {
      state.overAllCISummary = action.payload;
    },
    setErrorCISummary(state, action) {
      state.errorCISummary = action.payload;
    },
    setCIStakeholderGroupPerception(state, action) {
      state.ciStakeholderGroupPerception = action.payload;
    },
    setErrorCIStakeholderGroupPerception(state, action) {
      state.errorCIStakeholderGroupPerception = action.payload;
    },
    setErrorCIBatchDelete(state, action) {
      state.errorCIBatchDelete = action.payload;
    },
    setErrorCreateChangeImpact(state, action) {
      state.errorCreateChangeImpact = action.payload;
    },
    setErrorUpdateChangeImpact(state, action) {
      state.errorUpdateChangeImpact = action.payload;
    },
    setErrorCIDetail(state, action) {
      state.errorCIDetail = action.payload;
    },
    setAiGeneratedData(state, action) {
      state.aiGeneratedData = action.payload;
    },
    setPersonaPopupData(state, action) {
      state.personaPopupData = action.payload;
    },
    setChangeImpactTableConfig(state, action) {
      state.changeImpactTableConfig = action.payload;
    },
    setProgramChangeImpactTableConfig(state, action) {
      state.programChangeImpactTableConfig = action.payload;
    },
    setInsightMonthsCard(state, action) {
      state.ciInsightMonthName = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  setPersonaPopupData,
  setAiGeneratedData,
  updateActiveColumns,
  setDefaultActiveColumns,
  updateChangeImpactTableData,
  updateColumnNames,
  setChangeImpactsTable,
  setErrorChangeImpactsTable,
  setCIProjectInsights,
  setErrorCIProjectInsights,
  setCIProgramInsights,
  setErrorCIProgramInsights,
  setErrorCIDownloadData,
  setCISummary,
  setCIDetail,
  setErrorCISummary,
  setCIStakeholderGroupPerception,
  setErrorCIStakeholderGroupPerception,
  setErrorCIBatchDelete,
  setErrorCreateChangeImpact,
  setErrorUpdateChangeImpact,
  setErrorCIDetail,
  setChangeImpactTableConfig,
  setProgramChangeImpactTableConfig,
  setInsightMonthsCard,
} = slice.actions;
