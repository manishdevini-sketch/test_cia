import { createSlice } from '@reduxjs/toolkit';
import { Channel, Priority, Status } from 'src/constants/communications';
import { Communication, CommunicationDetails } from 'src/validator/communications/communications';

export const communicationDetailInitialState: Communication = {
  id: '',
  communicationId: '',
  owner: '',
  date: '',
  endDate: '',
  frequency: '',
  stakeholderGroups: [],
  changeImpacts: [],
  priority: Priority.Empty,
  approver: '',
  senderOrganizer: '',
  locations: [],
  workstreams: [],
  internalExternal: '',
  legalPOC: '',
  languages: [],
  contentSources: '',
  engagement: '',
  communicationStatus: Status.Empty,
  channelMedium: Channel.Empty,
  contentEventType: [],
  title: '',
  subtitle: '',
  persona: [],
  projectId: '',
  projectName: '',
};

export const ceDetailInitialState: CommunicationDetails = {
  id: '',
  communicationId: '',
  owner: null,
  date: '',
  endDate: null,
  frequency: '',
  stakeholderGroups: [],
  changeImpacts: [],
  priority: Priority.Empty,
  approver: null,
  senderOrganizer: '',
  locations: [],
  location2Ids: [],
  location3Ids: [],
  workstreams: [],
  internalExternal: null,
  legalPOC: null,
  languages: [],
  contentSources: null,
  engagement: null,
  communicationStatus: Status.Empty,
  channelMedium: Channel.Empty,
  contentEventType: [],
  title: '',
  subtitle: '',
};

const initialState = {
  activeCommunicationDetail: ceDetailInitialState,
  activeCommunicationOverview: communicationDetailInitialState,
};

const slice = createSlice({
  name: 'communicationDetail',
  initialState,
  reducers: {
    setCommunicationDetails(state, action) {
      state.activeCommunicationOverview = action.payload;
    },
    setCommsDataDetails(state, action) {
      state.activeCommunicationDetail = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const { setCommunicationDetails, setCommsDataDetails } = slice.actions;
