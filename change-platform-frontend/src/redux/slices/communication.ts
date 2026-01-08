// redux
import { createSlice } from '@reduxjs/toolkit';

// type
import { CommunicationState } from 'src/@types/communication';

// fallback
import {
  fallbackCeDetails,
  fallbackCommsRecommendationRibbon,
  fallbackCommunicationTable,
  fallbackProgramCommunicationTable,
} from 'src/fallback/cmp/communications';
import { fallbackProjectPlannedCommunications } from 'src/fallback/cmp/plannedCommunications';
import { fallbackProgramPlannedCommunications } from 'src/fallback/cmp/programPlannedCommunications';

const CLEAN_ATTRIBUTE_NAMES_MAPPING = {
  id: 'ID',
  owner: 'Owner',
  date: 'Start date',
  endDate: 'End date',
  frequency: 'Frequency',
  stakeholderGroups: 'Stakeholder groups',
  changeImpacts: 'Change impacts',
  priority: 'Priority',
  approver: 'Approver',
  senderOrganizer: 'Sender/organizer',
  locations: 'Locations',
  workstreams: 'Workstreams',
  internalExternal: 'Internal / External communication',
  legalPOC: 'Requires legal point of contact',
  languages: 'Languages',
  contentSources: 'Content sources',
  engagement: 'Engagement level',
};

const CLEAN_COLUMN_NAMES_MAPPING = {
  title: 'Title',
  communicationId: 'Communications ID',
  channelMedium: 'Channel / Medium',
  contentEventType: 'Content / Event Types',
  stakeholderGroups: 'Org Level 4',
  level03Ids: 'Org Level 3',
  level02Ids: 'Org Level 2',
  level01Ids: 'Org Level 1',
  date: 'Start Date',
  communicationStatus: 'Status',
  priority: 'Priority',
  owner: 'Owner',
  frequency: 'Frequency',
  endDate: 'End Date',
  engagement: 'Engagement Level',
  persona: 'Persona',
  legalPOC: 'Requires Legal Point of Contact',
  location3Ids: 'Location Level 3',
  location2Ids: 'Location Level 2',
  locations: 'Location Level 1',
  approver: 'Approver',
  senderOrganizer: 'Sender / Organizer',
  internalExternal: 'Internal / External',
  languages: 'Languages',
  contentSources: 'Content Source',
  changeImpacts: 'Change Impacts',
  workstreams: 'Workstreams',
  projectName: 'Project',
};

const defaultColumns = [
  'title',
  'communicationId',
  'channelMedium',
  'contentEventType',
  'stakeholderGroups',
  'date',
  'communicationStatus',
  'priority',
  'owner',
];
const initialState: CommunicationState = {
  defaultColumns,
  activeColumns: defaultColumns,
  programActiveColumns: [
    'title',
    'communicationId',
    'channelMedium',
    'contentEventType',
    'stakeholderGroups',
    'date',
    'communicationStatus',
    'priority',
    'owner',
  ],
  allCleanAttributeNamesMapping: {
    ...CLEAN_ATTRIBUTE_NAMES_MAPPING,
  },
  allCleanColumnNamesMapping: {
    ...CLEAN_COLUMN_NAMES_MAPPING,
  },
  selectableColumns: [
    'title',
    'communicationId',
    'channelMedium',
    'contentEventType',
    'stakeholderGroups',
    'level03Ids',
    'level02Ids',
    'level01Ids',
    'date',
    'communicationStatus',
    'priority',
    'owner',
    'frequency',
    'endDate',
    'engagement',
    'persona',
    'legalPOC',
    'locations',
    'location3Ids',
    'location2Ids',
    'approver',
    'senderOrganizer',
    'internalExternal',
    'languages',
    'contentSources',
    'changeImpacts',
    'workstreams',
  ],
  commsInsights: undefined,
  errorCommsInsights: '',
  commsRecommendations: undefined,
  errorCommsRecommendations: '',
  commsRecommendationRibbon: fallbackCommsRecommendationRibbon,
  errorCommsRecommendationRibbon: '',
  programCommunications: undefined,
  errorProgramCommunications: '',
  projectCommunications: undefined,
  errorProjectCommunications: '',
  plannedCommunications: fallbackProjectPlannedCommunications,
  programPlannedCommunications: fallbackProgramPlannedCommunications,
  errorProgramPlannedCommunications: '',
  errorPlannedCommunications: '',
  errorCreateCommunication: '',
  errorUpdateCommunication: '',
  errorDeleteProjectCommunications: '',
  selectedDate: new Date(),
  selectedFilters: '',
  stakeholderGroupAtRisk: [],
  shgBtnClicked: false,
  ceDetails: fallbackCeDetails,
  errorCEDetails: '',
  communicationTable: fallbackCommunicationTable,
  programCommunicationTable: fallbackProgramCommunicationTable,
  errorProgramCommunicationTable: '',
  errorCommunicationTable: '',
  errorCommsBatchDelete: '',
  errorProgramCommsBatchDelete: '',
  communicationTableConfig: undefined,
  programCommunicationTableConfig: undefined,
  commsInsightsDelayed: undefined,
  commsInsightsUpcoming: undefined,
  commsInsightsCompleted: undefined,
  errorCommsInsightsDelayed: '',
  errorCommsInsightsUpcoming: '',
  errorCommsInsightsCompleted: '',
};

const slice = createSlice({
  name: 'communication',
  initialState,
  reducers: {
    // update active columns
    updateActiveColumns(state, action) {
      state.activeColumns = action.payload;
    },
    updateProgramActiveColumns(state, action) {
      state.programActiveColumns = action.payload;
    },
    setCommsInsights(state, action) {
      state.commsInsights = action.payload;
    },
    setCommsInsightsDelayed(state, action) {
      state.commsInsightsDelayed = action.payload;
    },
    setCommsInsightsUpcoming(state, action) {
      state.commsInsightsUpcoming = action.payload;
    },
    setCommsInsightsCompleted(state, action) {
      state.commsInsightsCompleted = action.payload;
    },
    setErrorCommsInsights(state, action) {
      state.errorCommsInsights = action.payload;
    },
    setErrorCommsInsightsDelayed(state, action) {
      state.errorCommsInsightsDelayed = action.payload;
    },
    setErrorCommsInsightsUpcoming(state, action) {
      state.errorCommsInsightsUpcoming = action.payload;
    },
    setErrorCommsInsightsCompleted(state, action) {
      state.errorCommsInsightsCompleted = action.payload;
    },
    setCommsRecommendations(state, action) {
      state.commsRecommendations = action.payload;
    },
    setErrorCommsRecommendations(state, action) {
      state.errorCommsRecommendations = action.payload;
    },
    setCommsRecommendationRibbon(state, action) {
      state.commsRecommendationRibbon = action.payload;
    },
    setErrorCommsRecommendationRibbon(state, action) {
      state.errorCommsRecommendationRibbon = action.payload;
    },
    setProgramCommunications(state, action) {
      state.programCommunications = action.payload;
    },
    setErrorProgramCommunications(state, action) {
      state.errorProgramCommunications = action.payload;
    },
    setProjectCommunications(state, action) {
      state.projectCommunications = action.payload;
    },
    setErrorProjectCommunications(state, action) {
      state.errorProjectCommunications = action.payload;
    },
    setPlannedCommunications(state, action) {
      state.plannedCommunications = action.payload;
    },
    setErrorPlannedCommunications(state, action) {
      state.errorPlannedCommunications = action.payload;
    },
    setProgramPlannedCommunications(state, action) {
      state.programPlannedCommunications = action.payload;
    },
    setErrorProgramPlannedCommunications(state, action) {
      state.errorProgramPlannedCommunications = action.payload;
    },
    setErrorCreateCommunication(state, action) {
      state.errorCreateCommunication = action.payload;
    },
    setErrorUpdateCommunication(state, action) {
      state.errorUpdateCommunication = action.payload;
    },
    setErrorDeleteProjectCommunications(state, action) {
      state.errorDeleteProjectCommunications = action.payload;
    },
    setProjectCommunicationsDelete(state, action) {
      state.projectCommunications = state.projectCommunications?.filter(
        (comm) => comm.id !== action.payload
      );
    },
    setSelectedDate(state, action) {
      state.selectedDate = action.payload;
    },
    setSelectedFilters(state, action) {
      state.selectedFilters = action.payload;
    },
    setStakeholderGroupAtRisk(state, action) {
      state.stakeholderGroupAtRisk = action.payload;
    },
    setShgBtnClicked(state, action) {
      state.shgBtnClicked = action.payload;
    },
    setCEDetails(state, action) {
      state.ceDetails = action.payload;
    },
    setErrorCEDetails(state, action) {
      state.errorCEDetails = action.payload;
    },
    setCommunicationTable(state, action) {
      state.communicationTable = action.payload;
    },
    setProgramCommunicationTable(state, action) {
      state.programCommunicationTable = action.payload;
    },
    setErrorProgramCommunicationTable(state, action) {
      state.errorProgramCommunicationTable = action.payload;
    },
    setErrorCommunicationTable(state, action) {
      state.errorCommunicationTable = action.payload;
    },
    setErrorCommsBatchDelete(state, action) {
      state.errorCommsBatchDelete = action.payload;
    },
    updateCommunicationTableData: (state, action) => {
      if (state.communicationTable) {
        state.communicationTable = action.payload;
      }
    },
    setErrorProgramCommsBatchDelete(state, action) {
      state.errorProgramCommsBatchDelete = action.payload;
    },
    updateProgramCommunicationTableData: (state, action) => {
      if (state.programCommunicationTable) {
        state.programCommunicationTable = action.payload;
      }
    },
    updateColumnNames(state, action) {
      const newColumnName = action.payload;
      state.allCleanColumnNamesMapping = {
        ...CLEAN_COLUMN_NAMES_MAPPING,
        stakeholderGroups: newColumnName.value.level04,
        locations: newColumnName.value.location1,
        location2Ids: newColumnName.value.location2,
        location3Ids: newColumnName.value.location3,
        level01Ids: newColumnName.value.level01,
        level02Ids: newColumnName.value.level02,
        level03Ids: newColumnName.value.level03,
      };
    },
    setCommunicationTableConfig(state, action) {
      state.communicationTableConfig = action.payload;
    },
    setProgramCommunicationTableConfig(state, action) {
      state.programCommunicationTableConfig = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  updateActiveColumns,
  updateProgramActiveColumns,
  setCommsInsights,
  setCommsInsightsDelayed,
  setCommsInsightsUpcoming,
  setCommsInsightsCompleted,
  setErrorCommsInsights,
  setErrorCommsInsightsDelayed,
  setErrorCommsInsightsUpcoming,
  setErrorCommsInsightsCompleted,
  setCommsRecommendations,
  setErrorCommsRecommendations,
  setCommsRecommendationRibbon,
  setErrorCommsRecommendationRibbon,
  setProgramCommunications,
  setErrorProgramCommunications,
  setProjectCommunications,
  setErrorProjectCommunications,
  setPlannedCommunications,
  setProjectCommunicationsDelete,
  setProgramPlannedCommunications,
  setErrorProgramPlannedCommunications,
  setErrorPlannedCommunications,
  setErrorCreateCommunication,
  setErrorUpdateCommunication,
  setErrorDeleteProjectCommunications,
  setSelectedDate,
  setSelectedFilters,
  setStakeholderGroupAtRisk,
  setShgBtnClicked,
  setCEDetails,
  setErrorCEDetails,
  setCommunicationTable,
  setProgramCommunicationTable,
  setErrorProgramCommunicationTable,
  setErrorCommunicationTable,
  setErrorCommsBatchDelete,
  updateCommunicationTableData,
  setErrorProgramCommsBatchDelete,
  updateProgramCommunicationTableData,
  updateColumnNames,
  setCommunicationTableConfig,
  setProgramCommunicationTableConfig,
} = slice.actions;
