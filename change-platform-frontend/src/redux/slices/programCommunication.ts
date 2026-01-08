// redux
import { createSlice } from '@reduxjs/toolkit';

// type
import { ProgramCommunicationState } from 'src/@types/communication';

// fallback
import { fallbackProgramCommunicationTable } from 'src/fallback/cmp/communications';

const CLEAN_ATTRIBUTE_NAMES_MAPPING = {
  id: 'ID',
  communicationId: 'Communications ID',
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
  'projectName',
  'channelMedium',
  'contentEventType',
  'stakeholderGroups',
  'date',
  'communicationStatus',
  'priority',
  'owner',
];
const initialState: ProgramCommunicationState = {
  defaultColumns,
  activeColumns: defaultColumns,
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
    'projectName',
  ],
  programCommunicationTable: fallbackProgramCommunicationTable,
  errorProgramCommunicationTable: '',
  programCommunicationTableConfig: undefined,
};

const slice = createSlice({
  name: 'communication',
  initialState,
  reducers: {
    // update active columns
    updateActiveColumns(state, action) {
      state.activeColumns = action.payload;
    },
    setProgramCommunicationTable(state, action) {
      state.programCommunicationTable = action.payload;
    },
    setErrorProgramCommunicationTable(state, action) {
      state.errorProgramCommunicationTable = action.payload;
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
  updateColumnNames,
  setProgramCommunicationTable,
  setErrorProgramCommunicationTable,
  setProgramCommunicationTableConfig,
} = slice.actions;
