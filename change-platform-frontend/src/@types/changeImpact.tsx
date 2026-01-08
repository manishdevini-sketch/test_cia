// types
import {
  CIDetail,
  CIProgramProjectInsights,
  CIProgramInsights,
  ProjectCIStakeholderGroupPerception,
  ProjectCISummary,
  ProjectCITable,
  ProgramCITable,
  CIPersonaResponse,
  CITableConfig,
} from 'src/validator/change-impacts';

export interface Filters {
  query?: string;
  id?: string[];
  startDate?: string[];
  endDate?: string[];
  title?: string[];
  owner?: string[];
  stakeholderGroups?: string[];
  numCommsPlanned?: number[] | null;
  degreeImpactPeople?: string[];
  degreeImpactTech?: string[];
  degreeImpactProcess?: string[];
  riskLevel?: string[];
  workstreams?: string[] | null;
  projectDependencies?: string[];
  location1?: string[];
  location2?: string[];
  location3?: string[];
  businessProcessLevel1?: string[];
  businessProcessLevel2?: string[];
  businessProcessLevel3?: string[];
  riskLikelihood?: string[];
  level01?: string[];
  level02?: string[];
  level03?: string[];
  notes?: string[];
  CultureBehaviorChange?: string[];
  EmployeeExperience?: string[];
  IDE?: string[];
  Leadership?: string[];
  LearningSkilling?: string[];
  Governance?: string[];
  OpModel?: string[];
  OrgDesign?: string[];
  ProcessProcedures?: string[];
  RolesResponsibilities?: string[];
  Sustainability?: string[];
  WorkingWays?: string[];
  DataAnalytics?: string[];
  InsightsReporting?: string[];
  Security?: string[];
  SystemPlatform?: string[];
  ToolsTemplate?: string[];
  AssignedInterventions?: string[];
  ChangeImpactStatus?: string[];
  ChangeImpactState?: string[];
}

export interface ChangeImpactColumnNames {
  id: string;
  startDate: string;
  endDate: string;
  title: string;
  owner: string;
  creator: string;
  stakeholderGroups: string;
  numCommsPlanned: string;
  degreeOfImpactPeople: string;
  degreeOfImpactTechnology: string;
  riskLevel: string;
  workstreams?: string;
  projectDependencies?: string;
  location1: string;
  location2: string;
  location3: string;
  degreeOfImpactProcess: string;
  riskLikelihood: string;
  businessProcessLevel1: string;
  businessProcessLevel2: string;
  businessProcessLevel3: string;
  level01?: string;
  level02?: string;
  level03?: string;
  notes: string;
  CultureBehavior: string;
  EmployeeExperience: string;
  InclusioAndDiversity: string;
  Leadership: string;
  LearningSkilling: string;
  Governance: string;
  OperationalModel: string;
  OrgDesign: string;
  ProcessProcedures: string;
  RolesResponsibilities: string;
  Sustainability: string;
  WaysOfWorking: string;
  DataAnalytics: string;
  InsightsReporting: string;
  Security: string;
  SystemPlatform: string;
  ToolsTemplate: string;
  PersonaName: string;
  AssignedInterventions?: string[];
  ChangeImpactStatus?: string[];
  ChangeImpactState?: string[];
}

export type ChangeImpactState = {
  defaultColumns?: string[];
  activeColumns: string[];
  allCleanAttributeNamesMapping: ChangeImpactColumnNames;
  allCleanColumnNamesMapping: ChangeImpactColumnNames;
  selectableColumns: string[];
  ciDetail: CIDetail;
  ciProjectInsights: CIProgramProjectInsights;
  ciProgramInsights: CIProgramInsights;
  errorCIProjectInsights: string;
  errorCIProgramInsights: string;
  changeImpactTable: ProjectCITable;
  errorChangeImpactTable: string;
  errorCIDownloadData: string;
  // TODO: Add Program Level CI Summary
  overAllCISummary: ProjectCISummary;
  errorCISummary: string;
  // TODO: Add Program Level Stakeholder Perception
  ciStakeholderGroupPerception: ProjectCIStakeholderGroupPerception;
  errorCIStakeholderGroupPerception: string;
  errorCIBatchDelete: string;
  errorCreateChangeImpact: string;
  errorUpdateChangeImpact: string;
  errorCIDetail: string;
  aiGeneratedData: any;
  personaPopupData: CIPersonaResponse[];
  changeImpactTableConfig: CITableConfig | undefined;
  programChangeImpactTableConfig: CITableConfig | undefined;
  ciInsightMonthName: string;
};

export interface IStakeholderAndPerception {
  id: string;
  perceptionOfChange: string | null;
}

export type ProgramChangeImpactState = {
  defaultColumns: string[];
  activeColumns: string[];
  allCleanAttributeNamesMapping: ChangeImpactColumnNames;
  allCleanColumnNamesMapping: ChangeImpactColumnNames;
  selectableColumns: string[];
  programChangeImpactTable: ProgramCITable;
  errorProgramChangeImpactTable: string;
};
