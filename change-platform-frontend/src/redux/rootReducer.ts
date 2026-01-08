import { combineReducers } from 'redux';
import { persistReducer } from 'redux-persist';
import createWebStorage from 'redux-persist/lib/storage/createWebStorage';
// slices
import mailReducer from 'src/redux/slices/mail';
import chatReducer from 'src/redux/slices/chat';
import productReducer from 'src/redux/slices/product';
import calendarReducer from 'src/redux/slices/calendar';
import recommendedActionCardReducer from 'src/redux/slices/recommendedActionCard';
import calculationsReducer from 'src/redux/slices/calculations';
import changeImpactReducer from 'src/redux/slices/changeImpact';
import changeImpactDetailReducer from 'src/redux/slices/changeImpactDetail';
import stakeholderReducer from 'src/redux/slices/stakeholder';
import notesReducer from 'src/redux/slices/note';
import modHistoryReducer from 'src/redux/slices/modificationHistory';
import previousUploadsTableReducer from 'src/redux/slices/previousUploadsTable';
import commonReducer from 'src/redux/slices/common';
import communicationReducer from 'src/redux/slices/communication';
import communicationDetailReducer from 'src/redux/slices/communicationDetail';
import cidReducer from 'src/redux/slices/cid';
import programReducer from 'src/redux/slices/program';
import programsReducer from 'src/redux/slices/programs';
import projectsReducer from 'src/redux/slices/projects';
import projectReducer from 'src/redux/slices/project';
import referenceDataReducer from 'src/redux/slices/referenceData';
import bulkUploadReducer from 'src/redux/slices/bulkUpload';
import organizationFiltersReducer from 'src/redux/slices/organizationFilters';
import organizationFiltersNewReducer from 'src/redux/slices/organizationNewFilters';
import organizationFilterReducer from 'src/redux/slices/organizationFilter';
import expertViewToggleReducer from 'src/redux/slices/expertView';
import notificationReducer from 'src/redux/slices/notification';
import paretosReducer from 'src/redux/slices/paretos';
import vaReducer from 'src/redux/slices/va';
import programStakeholderTableReducer from 'src/redux/slices/programStakeholderTable';
import programChangeImpactReducer from 'src/redux/slices/programChangeImpact';
import programNavigationReducer from 'src/redux/slices/programNavigation';
import mainNavigationReducer from 'src/redux/slices/mainNavigation';
import projectNavigationReducer from 'src/redux/slices/projectNavigation';
import appStateReducer from 'src/redux/slices/appState';
import clientLabelReducer from 'src/redux/slices/clientLabel';
import sessionAppInsightReducer from 'src/redux/slices/sessionAppInsight';
import feedbackReducer from 'src/redux/slices/feedback';
import userPreferenceTableReducer from 'src/redux/slices/userPreferenceTable';
import yearsDataReducer from 'src/redux/slices/years';
import programCommunicationReducer from 'src/redux/slices/programCommunication';
import projectNotificationReducer from 'src/redux/slices/projectNotification';
import notificationUpdateReducer from 'src/redux/slices/notificationUpdate';
import conversationStarterReducer from 'src/redux/slices/conversationStarter';
// ----------------------------------------------------------------------

const createNoopStorage = () => ({
  getItem(_key: string) {
    return Promise.resolve(null);
  },
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setItem(_key: string, value: any) {
    return Promise.resolve(value);
  },
  removeItem(_key: string) {
    return Promise.resolve();
  },
});

const storage = typeof window !== 'undefined' ? createWebStorage('local') : createNoopStorage();

const rootPersistConfig = {
  key: 'root',
  storage,
  keyPrefix: 'redux-',
  whitelist: [],
};

const productPersistConfig = {
  key: 'product',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['sortBy', 'checkout'],
};

// persist temporary
const recommendedActionCardPersistConfig = {
  key: 'recommendedActionCard',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['data', 'activityTypeData', 'cardStatus', 'activeSectionId'],
};

const changeImpactDetailPersistConfig = {
  key: 'changeImpactDetail',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['activeImpactOverview'],
};

const communicationDetailPersistConfig = {
  key: 'communicationDetail',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['activeCommunicationOverview'],
};

const cidPersistConfig = {
  key: 'cidDashboard',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['isLoadingContent'],
};
const programPersistConfig = {
  key: 'program',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['program'],
};

const expertViewToggleConfig = {
  key: 'expertView',
  storage,
  keyPrefix: 'redux-',
  whitelist: ['isExpertViewEnabled'],
};

const clientLabelPersistConfig = {
  key: 'clientLabel',
  storage,
  keyPrefix: 'redux-',
  whiteList: ['data'],
};

const userPreferencePersistConfig = {
  key: 'userPreferencePersist',
  storage,
  keyPrefix: 'redux-',
  whiteList: ['data'],
};

const sessionAppInsightConfig = {
  key: 'appInsightSession',
  storage,
  keyPrefix: 'redux-',
};

const vaChatPersistConfig = {
  key: 'va',
  storage,
  keyPrefix: 'redux-',
  whiteList: ['va'],
};

const projectNotifConfig = {
  key: 'projectNotification',
  storage,
  keyPrefix: 'redux-',
  whiteList: ['projectNotification', 'isOpenDetails', 'timeRemaining', 'currentPath'],
};

const rootReducer = combineReducers({
  appState: appStateReducer,
  mail: mailReducer,
  chat: chatReducer,
  calendar: calendarReducer,
  product: persistReducer(productPersistConfig, productReducer),
  recommendedActionCard: persistReducer(
    recommendedActionCardPersistConfig,
    recommendedActionCardReducer
  ),
  calculations: calculationsReducer,
  changeImpact: changeImpactReducer,
  changeImpactDetail: persistReducer(changeImpactDetailPersistConfig, changeImpactDetailReducer),
  communication: communicationReducer,
  communicationDetail: persistReducer(communicationDetailPersistConfig, communicationDetailReducer),
  notes: notesReducer,
  stakeholder: stakeholderReducer,
  modifications: modHistoryReducer,
  previousUploadsTable: previousUploadsTableReducer,
  common: commonReducer,
  cid: persistReducer(cidPersistConfig, cidReducer),
  program: persistReducer(programPersistConfig, programReducer),
  programs: programsReducer,
  projects: projectsReducer,
  project: projectReducer,
  referenceData: referenceDataReducer,
  bulkUpload: bulkUploadReducer,
  organizationFilters: organizationFiltersReducer,
  organizationFiltersNew: organizationFiltersNewReducer,
  organizationFilter: organizationFilterReducer,
  expertViewToggle: persistReducer(expertViewToggleConfig, expertViewToggleReducer),
  notification: notificationReducer,
  paretos: paretosReducer,
  va: persistReducer(vaChatPersistConfig, vaReducer),
  programStakeholderTable: programStakeholderTableReducer,
  programChangeImpact: programChangeImpactReducer,
  programNavigation: programNavigationReducer,
  mainNavigation: mainNavigationReducer,
  projectNavigation: projectNavigationReducer,
  clientLabel: persistReducer(clientLabelPersistConfig, clientLabelReducer),
  sessionAppInsight: persistReducer(sessionAppInsightConfig, sessionAppInsightReducer),
  feedback: feedbackReducer,
  userPreferenceTable: persistReducer(userPreferencePersistConfig, userPreferenceTableReducer),
  years: yearsDataReducer,
  programCommunication: programCommunicationReducer,
  projectNotification: persistReducer(projectNotifConfig, projectNotificationReducer),
  notificationUpdate: notificationUpdateReducer,
  conversationStarter: conversationStarterReducer,
});

export type TRootState = ReturnType<typeof rootReducer>;

export { rootPersistConfig, rootReducer };
