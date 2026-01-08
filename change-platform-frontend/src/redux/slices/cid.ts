import { createSlice } from '@reduxjs/toolkit';

export interface ICardMetrics {
  id: string;
  previewImageUrl: string;
  previewImageAlt: string;
}

export interface ISelectedChatMessage {
  message: string;
  messageModalDisplay?: string;
  messageChatDisplay?: string;
  card: ICardMetrics;
  vaChatRequest?: VAChatRequest;
}

export interface VAChatRequest_LEGACY {
  access_dimension?: string;
  specific_project?: string;
  specific_stakeholder?: string;
  type_of_question: string;
  recommendation_topic: string;
  specific_entity: string;
  generic_query_about_one_of_many: VaChatMultiQuery;
}

export interface VAChatRequest {
  clientId?: string;
  conversationSessionUId?: string;
  conversationName?: string;
  questionUId?: string;
  userID?: string;
  accessDimension?: string;
  queryCategory: string;
  query: string;
  dimensionId?: string;
  dimensionName?: string;
  pastPeriods?: number;
  futurePeriods?: number;
  isProgram?: boolean;
  level?: number;
  programId?: string;
  programName?: string;
  projectId?: string;
  projectName?: string;
}

export enum VaChatMultiQuery {
  YES = 'YES',
  NO = 'NO',
}

export enum VaChatCategory {
  OPEN_CHAT = 'OPEN_CHAT',
  CHANGE_INTENSITY = 'CHANGE_INTENSITY',
  PROJECT_RISK = 'PROJECT_RISK',
  PROGRAM_RISK = 'PROGRAM_RISK',
  STAKE_HOLDER_GROUP = 'STAKEHOLDER',
  COMMUNICATIONS = 'COMMUNICATIONS',
  PERFORMANCE_DRIVERS = 'PERFORMANCE_DRIVERS',
  TRANSFORMATION_DRIVERS = 'TRANSFORMATION_DRIVERS',
  COMMS_STAKEHOLDER = 'COMMS_STAKEHOLDER',
}
export enum VAQueryCategory {
  CHANGE_INTENSITY = 'CHANGE_INTENSITY',
  COMMUNICATION = 'COMMUNICATION',
  PROGRAM_RISK = 'PROGRAM_RISK',
  PROJECT_RISK = 'PROJECT_RISK',
  STAKEHOLDER = 'STAKEHOLDER',
  TOP_FOCUS = 'TOP_FOCUS',
}
export enum VaAccessDimensions {
  PROGRAM = 'PROGRAM',
  PROJECT = 'PROJECT',
  STAKEHOLDER = 'STAKEHOLDER',
  ENTERPRISE = 'ENTERPRISE',
}

export enum VaChatAccessDimension {
  PROGRAM = 'PROGRAM',
  PROJECT = 'PROJECT',
  STAKEHOLDER = 'STAKEHOLDER',
  ENTERPRISE = 'ENTERPRISE',
  COMMUNICATIONS = 'COMMUNICATIONS',
}

interface ICidDashboard {
  isArrowButtonClicked: boolean;
  isEditButtonClicked: boolean;
  isLoadingContent: boolean;
  isWritingContent: boolean;
  cardMetrics: Array<ICardMetrics>;
  cardMetricsMessage: ISelectedChatMessage | null;
  isFabOpen: boolean;
  isChatOpen: boolean;
}

export const initialState: ICidDashboard = {
  isArrowButtonClicked: false,
  isEditButtonClicked: false,
  isLoadingContent: false,
  isWritingContent: false,
  cardMetrics: [
    {
      id: 'cid-project-risk',
      previewImageUrl: '/assets/chat/metrics_project_risk.png',
      previewImageAlt: 'Project risk profile',
    },
    {
      id: 'cid-program-risk',
      previewImageUrl: '/assets/chat/metrics_program_risk.png',
      previewImageAlt: 'Program risk profile',
    },
    {
      id: 'cid-change-intensity',
      previewImageUrl: '/assets/chat/metrics_change_intensity.png',
      previewImageAlt: 'Change intensity',
    },
    {
      id: 'cid-stakeholder-groups',
      previewImageUrl: '/assets/chat/metrics_stakeholder_groups.png',
      previewImageAlt: 'Stakeholder groups to focus on',
    },
    {
      id: 'cid-transformation-drivers',
      previewImageUrl: '/assets/chat/metrics_transformation_drivers.png',
      previewImageAlt: 'Transformation drivers',
    },
    {
      id: 'cid-communications',
      previewImageUrl: '/assets/chat/metrics_communications.png',
      previewImageAlt: 'Communications',
    },
    {
      id: 'cid-leadership-alignment',
      previewImageUrl: '/assets/chat/metrics_leadership_alignment.png',
      previewImageAlt: 'Insight Scan',
    },
  ],
  cardMetricsMessage: null,
  isFabOpen: false,
  isChatOpen: false,
};

const cmpSlice = createSlice({
  name: 'cidDashboard',
  initialState,
  reducers: {
    setIsArrowButtonClicked(state, action) {
      state.isArrowButtonClicked = action.payload;
    },
    setIsEditButtonClicked(state, action) {
      state.isEditButtonClicked = action.payload;
    },
    setIsLoadingContent(state, action) {
      state.isLoadingContent = action.payload;
    },
    setIsWritingContent(state, action) {
      state.isWritingContent = action.payload;
    },
    setCardMetricsMessage(state, action) {
      state.cardMetricsMessage = action.payload;
    },
    setIsFabOpen(state, action) {
      state.isFabOpen = action.payload;
    },
    setIsChatOpen(state, action) {
      state.isChatOpen = action.payload;
    },
  },
});

// Actions
export const {
  setIsArrowButtonClicked,
  setIsEditButtonClicked,
  setIsLoadingContent,
  setIsWritingContent,
  setCardMetricsMessage,
  setIsFabOpen,
  setIsChatOpen,
} = cmpSlice.actions;

// Reducer
export default cmpSlice.reducer;
