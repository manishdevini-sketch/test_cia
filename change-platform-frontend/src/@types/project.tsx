import { Status } from 'src/constants/projects';
import { ProjectCITable } from 'src/validator/change-impacts';

export interface Filters {
  programId?: string;
}

export interface LinkButton {
  title: string;
  link: string;
}

export interface StakeholderGroups {
  id: number;
  name: string;
  value: string;
}

export interface ExperienceGraphData {
  title: string;
  subTitle: string;
  stakeholderGroups: StakeholderGroups[];
  linkButton: LinkButton;
}

export interface SelectedOption {
  owner?: string[];
  frequency?: string[]; // change the type of frequency if there are changes in data.
  stakeholderGroups?: string[];
  changeImpacts?: string[];
  priority?: string[];
  approver?: string[];
  locations?: string[];
  workstreams?: string[];
  internalExternal?: string[];
  legalPoc?: string[];
  languages?: string[];
}

export interface OverAllScoreData {
  title: string;
  categories: {
    name: string;
    subCategories: string[];
  }[];
  chartData: CIChartData[];
}

export interface CIChartData {
  id: string;
  projectId: string;
  mostImpactedStakeholderGroup: string;
  mostImpactedStakeholderGroupScore: number;
  data: {
    id: string;
    label: string;
    averageScore: number;
    totalNumber: number;
  }[];
}

export interface CEPlannedData {
  title: string;
  years: string[];
  labels: string[];
  labelsBottom: string[];
  series: {
    [year: number]: { data: number[] }[];
  };
}

export interface CIStakeholderPerceptionData {
  title: string;
  labels: string[];
  labelsBottom: string[];
  series: { name: string; data: number[]; color: string }[];
}

export interface InsightsCardData {
  id: string;
  title: string;
  ctaLabel?: string;
  ctaLabelColor?: string;
  description?: string;
  descriptionType?: string;
  status?: string;
  icon?: string;
  iconColor?: string;
  actionButtonTitle?: string;
  link?: string | null;
  defaultLink?: string;
  color?: string;
  isStakeholderCountCard?: boolean;
  actionButtonIcon?: string;
  statusDescription?: string;
  centerList?: string[];
  textColor?: string;
  pillColor?: string;
  ariaLabel?: string;
  altText?: string;
}

export interface ProjectData {
  stakeholder: {
    title: string;
    subTitle?: string;
    cardData: InsightsCardData[];
    // TODO: Remove this once Project-level Data is fully migrated as this is not included in the Figma Pages V3
    experienceGraphData: ExperienceGraphData;
    stakeholderEngagement?: StakeholderEngagement;
    persona?: StakeholderEngagement;
    stakeholderAnalysis?: StakeholderAnalysis;
  };
  impacts: {
    title: string;
    subTitle: string;
    cardData: InsightsCardData[];
    overAllChangeImpactScoreData?: OverAllScoreData;
    ciStakeholderPerceptionData?: CIStakeholderPerceptionData;
    ciTableData?: ProjectCITable;
  };
  communications: {
    title: string;
    subTitle?: string;
    cardData: InsightsCardData[];
    communicationDetailOptions?: SelectedOption;
    cePlannedData?: CEPlannedData;
  };
  overview: {
    title: string;
    subTitle?: string;
    cardData: InsightsCardData[];
  };
  recommendations: {
    title: string;
    subTitle: string;
    cardData: InsightsCardData[];
  };
}

export interface SEChartData {
  stakeholderId?: number;
  name: string;
  data: unknown;
}

export interface StakeholderAnalysisCard {
  id: string;
  title: string;
  value: number;
  percentage: number;
}

export interface StakeholderEngagement {
  chartData: SEChartData[];
  title: string;
}

export interface StakeholderAnalysis {
  cards: StakeholderAnalysisCard[];
}

/**
 * If this is updated, the Zod schema validation must be updated in src/validator/cmp-my-projects/schema.tsx!!!
 */
export interface Project {
  id: string;
  projectName: string;
  name: string;
  programId: string;
  status: Status;
  lastEdited: string;
  progress: number;
  projectLeads: string[] | string;
  level?: string;
  description: string;
  insights: InsightsCardData[];
  projectData: ProjectData;
  phases: {
    id: string;
    phase: string;
    startDate: string;
    endDate: string;
    milestones: {
      id: string;
      milestone: string;
      milestoneDate: string;
    }[];
  }[];
  workstreams: {
    id: string;
    workstream: string;
    identityLead: string;
  }[];
  stakeholderGroup: string | null;
}
