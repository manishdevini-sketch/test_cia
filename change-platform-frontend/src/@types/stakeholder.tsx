// Validator
import {
  ProjectStakeholderInsights,
  ProgramStakeholderInsights,
  Stakeholders,
  ProjectStakeholderPrioritization,
  StakeholderDetails,
  StakeholderDeleteValidation,
  StakeholderDeleteReassign,
  Recommendations,
  ProgramStakeholderPrioritization,
  StakeholderTableConfig,
} from 'src/validator/stakeholder';

export interface Filters {
  query?: string;
  title?: string;
  stakeholderGroups?: string[];
  tgpsStatus?: string[];
  ids?: string[];
  location?: string[];
  stakeholder?: string[];
  noOfEmployees?: string[];
  influence?: string[];
  impact?: string[];
  ciPeople?: string[];
  ciProcess?: string[];
  ciTechnology?: string[];
  orgLevel1?: string[];
  orgLevel2?: string[];
  orgLevel3?: string[];
  persona?: string[];
  description?: string[];
  motValueDrivers?: string[];
  barriers?: string[];
  location1?: string[];
  location2?: string[];
  location3?: string[];
  link?: string[];
  zoneMap?: string[];
  noOfLinkedCI?: string[];
  noOfLinkedComms?: string[];
  workstream?: string[];
  teamPerformance?: string;
  projectName?: string[];
}

export interface StakeholderColumnNames {
  id: string;
  stakeholder: string;
  noOfEmployees: string;
  influence: string;
  impact: string;
  ciPeople: string;
  ciProcess: string;
  ciTechnology: string;
  orgLevel1: string;
  orgLevel2: string;
  orgLevel3: string;
  personas: string;
  description: string;
  motValueDrivers: string;
  barriers: string;
  location1: string;
  location2: string;
  location3: string;
  link: string;
  zoneMap: string;
  noOfLinkedCI: string;
  noOfLinkedComms: string;
  workstreams: string;
  teamPerformance: string;
  projectName: string;
}

export type StakeholderState = {
  defaultColumns?: string[];
  activeColumns: string[];
  allCleanAttributeNamesMapping: StakeholderColumnNames;
  allCleanColumnNamesMapping: StakeholderColumnNames;
  selectableColumns: string[];
  projectStakeholderInsights: ProjectStakeholderInsights | undefined;
  projectStakeholderInsightsNeedsAttention: ProjectStakeholderInsights | undefined;
  projectStakeholderInsightsMostImpact: ProjectStakeholderInsights | undefined;
  errorProjectStakeholderInsights: string;
  errorProjectStakeholderInsightsNeedsAttention: string;
  errorProjectStakeholderInsightsMostImpact: string;
  programStakeholderInsights: ProgramStakeholderInsights | undefined;
  programStakeholderInsightsNeedsAttention: ProgramStakeholderInsights | undefined;
  programStakeholderInsightsMostImpact: ProgramStakeholderInsights | undefined;
  errorProgramStakeholderInsights: string;
  errorProgramStakeholderInsightsNeedsAttention: string;
  errorProgramStakeholderInsightsMostImpact: string;
  stakeholderTable: Stakeholders;
  errorStakeholderTable: string;
  stakeholderPrioritization: ProjectStakeholderPrioritization;
  programStakeholderPrioritization: ProgramStakeholderPrioritization;
  errorStakeholderPrioritization: string;
  errorProgramStakeholderPrioritization: string;
  stakeholderDetails: StakeholderDetails;
  errorStakeholderDetails: string;
  errorDeleteStakeholder: string;
  deleteValidationStakeholder: StakeholderDeleteValidation;
  errorDeleteValidationStakeholder: string;
  deleteReassignStakeholder: StakeholderDeleteReassign;
  errorDeleteReassignStakeholder: string;
  recommendations: Recommendations;
  errorRecommendations: string;
  insightStakeholder?: string;
  stakeholderTableConfig: StakeholderTableConfig | undefined;
};

export type ProgramStakeholderTableState = {
  defaultColumns: string[];
  activeColumns: string[];
  allCleanAttributeNamesMapping: StakeholderColumnNames;
  allCleanColumnNamesMapping: StakeholderColumnNames;
  selectableColumns: string[];
  stakeholderTable: Stakeholders;
  errorStakeholderTable: string;
  programStakeholderTableConfig: StakeholderTableConfig | undefined;
};
