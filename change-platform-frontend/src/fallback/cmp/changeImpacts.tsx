// validator
import {
  CIDetail,
  CIProgramProjectInsights,
  CIProgramInsights,
  ProjectCIStakeholderGroupPerception,
  ProjectCISummary,
  ProjectCITable,
  ProgramCITable,
  CIPersonaResponse,
} from 'src/validator/change-impacts';

// constant
import { ImpactLevel } from 'src/constants/changeImpact';

// Project Level Insights
export const ciFallbackProgramProjectInsights: CIProgramProjectInsights = {
  mostImpactedLevel04Data: {
    id: '',
    name: '',
  },
  highestCICurrMonth: {
    id: '',
    name: '',
  },
  mostImpactedCategoryCurrMonth: {
    id: '',
    name: '',
    count: 0,
  },
};

// Program Level Insights
export const ciFallbackProgramInsights: CIProgramInsights = {
  mostImpactedLevel03Data: {
    id: '',
    name: '',
  },
  highestCICurrMonth: {
    id: '',
    name: '',
  },
  mostImpactedCategoryCurrMonth: {
    id: '',
    name: '',
    count: 0,
  },
};

export const ciFallbackTable: ProjectCITable = [];

export const programCIFallbackTable: ProgramCITable = [];

export const ciFallbackDetail: CIDetail = {
  id: null,
  title: null,
  startDate: null,
  summary: null,
  currentState: null,
  futureState: null,
  changeImpactState: null,
  owner: null,
  creator: null,
  riskLevel: null,
  riskLikelihood: null,
  endDate: null,
  projectDependencyIds: null,
  notes: null,
  changeimpactId: null,
  description: null,
  degreeOfImpactPeople: null,
  degreeOfImpactProcess: null,
  degreeOfImpactTechnology: null,
  level04: [],
  location1Ids: null,
  location2Ids: null,
  location3Ids: null,
  businessProcessLevel1Ids: null,
  businessProcessLevel2Ids: null,
  businessProcessLevel3Ids: null,
  workstreamIds: null,
  changeImpactStatus: '',
  interventions: [],
  AIGeneratedFields: [],
  assignedInterventions: null,
};

export const ciSummaryFallback: ProjectCISummary = {
  category: {
    totalCICount: 0,
    people: {
      impactedCICount: 0,
      percentage: 0,
      score: null,
      scale: null,
      ciList: [],
      stakeholderDetails: [],
      employeeExperience: null,
      leadership: null,
      learningSkilling: null,
      cultureBehaviorChange: null,
      ide: null,
    },
    process: {
      impactedCICount: 0,
      percentage: 0,
      score: null,
      scale: null,
      ciList: [],
      stakeholderDetails: [],
      governance: null,
      opModel: null,
      orgDesign: null,
      processProcedure: null,
      rolesResponsibilities: null,
      sustainability: null,
      workingWays: null,
    },
    technology: {
      impactedCICount: 0,
      percentage: 0,
      score: null,
      scale: null,
      ciList: [],
      stakeholderDetails: [],
      dataAnalytics: null,
      insightsReporting: null,
      security: null,
      systemPlatform: null,
      toolsTemplate: null,
    },
  },
  Organization: {
    L1: [],
    L2: [],
    L3: [],
    L4: null,
  },
  Personas: [],
  filteredCIs: [],
  filteredSGName: [],
};
export const fallbackCIStakeholderGroupPerception: ProjectCIStakeholderGroupPerception =
  {} as ProjectCIStakeholderGroupPerception;

export const ciPersonaResponseFallback: CIPersonaResponse[] = [] as CIPersonaResponse[];
