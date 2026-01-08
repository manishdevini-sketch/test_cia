// validator
import { CommsInsight } from 'src/validator/communications/commsInsight';
import { CommsRecommendationArray } from 'src/validator/communications/commsRecommendation';
import {
  CommsTable,
  CommsTableConfig,
  CommunicationDetails,
  CommunicationsArray,
  ProgramCommsTable,
} from 'src/validator/communications/communications';
import { ProjectPlannedCommunications } from 'src/validator/communications/projectPlannedCommunications';
import { CommsRecommendationRibbonArray } from 'src/validator/communications/commsRecommendationRibbon';
import { ProgramPlannedCommunications } from 'src/validator/communications/programPlannedCommunications';

export interface Filters {
  query?: string;
  ids?: string[];
  stakeholderGroups?: string[];
}

export interface CommunicationColumnNames {
  id: string;
  communicationId: string;
  owner: string;
  date: string;
  endDate: string;
  frequency: string;
  level01Ids: string;
  level02Ids: string;
  level03Ids: string;
  stakeholderGroups: string;
  changeImpacts: string;
  priority: string;
  approver: string;
  senderOrganizer: string;
  locations: string;
  location2Ids: string;
  location3Ids: string;
  workstreams: string;
  internalExternal: string;
  legalPOC: string;
  languages: string;
  contentSources: string;
  engagement: string;
}

export type CommunicationState = {
  defaultColumns?: string[];
  activeColumns: string[];
  programActiveColumns: string[];
  allCleanAttributeNamesMapping: CommsTableColumnNames;
  allCleanColumnNamesMapping: CommsTableColumnNames;
  selectableColumns: string[];
  commsInsights: CommsInsight | undefined;
  commsInsightsDelayed: CommsInsight | undefined;
  commsInsightsUpcoming: CommsInsight | undefined;
  commsInsightsCompleted: CommsInsight | undefined;
  errorCommsInsights: string;
  errorCommsInsightsDelayed: string;
  errorCommsInsightsUpcoming: string;
  errorCommsInsightsCompleted: string;
  commsRecommendations: CommsRecommendationArray | undefined;
  errorCommsRecommendations: string;
  commsRecommendationRibbon: CommsRecommendationRibbonArray;
  errorCommsRecommendationRibbon: string;
  programCommunications: CommunicationsArray | undefined;
  errorProgramCommunications: string;
  projectCommunications: CommunicationsArray | undefined;
  errorProjectCommunications: string;
  plannedCommunications: ProjectPlannedCommunications | undefined;
  programPlannedCommunications: ProgramPlannedCommunications | undefined;
  errorProgramPlannedCommunications: string;
  errorPlannedCommunications: string;
  errorCreateCommunication: string;
  errorUpdateCommunication: string;
  errorDeleteProjectCommunications: string | null;
  selectedDate: Date;
  selectedFilters: string;
  stakeholderGroupAtRisk: string[];
  shgBtnClicked: boolean;
  ceDetails: CommunicationDetails | undefined;
  errorCEDetails: string;
  communicationTable: CommsTable;
  programCommunicationTable: ProgramCommsTable;
  errorProgramCommunicationTable: string;
  errorCommunicationTable: string;
  errorCommsBatchDelete: string;
  errorProgramCommsBatchDelete: string;
  communicationTableConfig: CommsTableConfig | undefined;
  programCommunicationTableConfig: CommsTableConfig | undefined;
};

export type ProgramCommunicationState = {
  defaultColumns?: string[];
  activeColumns: string[];
  allCleanAttributeNamesMapping: CommsTableColumnNames;
  allCleanColumnNamesMapping: CommsTableColumnNames;
  selectableColumns: string[];
  programCommunicationTable: ProgramCommsTable;
  errorProgramCommunicationTable: string;
  programCommunicationTableConfig: CommsTableConfig | undefined;
};
export interface CommunicationFilters {
  query?: string;
  ids?: string[];
  id?: string;
  communicationId?: string;
  title?: string;
  subtitle?: string;
  communicationStatus?: string;
  date?: string;
  endDate?: string;
  channelMedium?: string;
  contentEventType?: string[];
  owner?: string;
  frequency?: string;
  level01Ids?: string[];
  level02Ids?: string[];
  level03Ids?: string[];
  stakeholderGroups?: string[];
  changeImpacts?: string[];
  priority?: string;
  approver?: string;
  senderOrganizer?: string;
  locations?: string[];
  location2Ids?: string[];
  location3Ids?: string[];
  workstreams?: string[];
  internalExternal?: string;
  legalPOC?: string;
  languages?: string[];
  contentSources?: string;
  engagement?: string;
  persona?: string[];
  projectId?: string;
  projectName?: string;
}
export interface CommsTableColumnNames {
  id?: string;
  communicationId?: string;
  title?: string;
  subtitle?: string;
  communicationStatus?: string;
  date?: string;
  endDate?: string;
  channelMedium?: string;
  contentEventType?: string;
  owner?: string;
  frequency?: string;
  level01Ids?: string;
  level02Ids?: string;
  level03Ids?: string;
  stakeholderGroups?: string;
  changeImpacts?: string;
  priority?: string;
  approver?: string;
  senderOrganizer?: string;
  locations?: string;
  location2Ids?: string;
  location3Ids?: string;
  workstreams?: string;
  internalExternal?: string;
  legalPOC?: string;
  languages?: string;
  contentSources?: string;
  engagement?: string;
  persona?: string;
  projectId?: string;
  projectName?: string;
}
