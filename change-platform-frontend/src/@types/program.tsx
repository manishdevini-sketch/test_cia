import { ExperienceGraphData, InsightsCardData } from 'src/@types/project';

export interface ProgramDescriptions {}
export interface Filters {
  programId?: string;
}

// TODO: This has already been moved to Project-level and renamed to ProjectInsights.
// Let's not delete it for now, while the pages are still not yet fully migrated.
export interface ProgramInsights {
  stakeholder: {
    title: string;
    subTitle?: string;
    cardData: InsightsCardData[];
    experienceGraphData: ExperienceGraphData;
  };
  impacts: {
    title: string;
    subTitle: string;
    cardData: InsightsCardData[];
  };
  communications: {
    title: string;
    subTitle?: string;
    cardData: InsightsCardData[];
  };
  overview: {
    title: string;
    cardData: InsightsCardData[];
  };
  recommendations: {
    title: string;
    subTitle: string;
    cardData: InsightsCardData[];
  };
}

interface ICardData {
  id: string;
  title: string;
  hashtags: string;
  text: string;
  status: string;
  icon: string;
}

export interface ProgramRecommendedActions {
  stakeholder?: {
    title?: string;
    cardData?: ICardData[];
  };
  impacts?: {
    title?: string;
    cardData?: ICardData[];
  };
  communications?: {
    title?: string;
    subTitle?: string;
    cardData?: ICardData[];
  };
  overview?: {
    title?: string;
    cardData?: ICardData[];
  };
}

export interface WorkingBoards {
  id: string;
  imgSrc: string;
  imgAlt: string;
  title: string;
  linkHref: string;
}
export interface ProgramCompletion {
  projectOverallCompletion: {
    title: string;
    description: string;
    percentage: number;
    riskRating: {
      status: string;
      riskValue: number;
    };
    chartData: number[];
  };
}

export interface UpcomingEvents {
  id: string;
  title: string;
  startDate: string; // iso-format
  endDate?: string;
  icon: string;
}

export interface Program {
  id: string; // numbers as strings
  programName: string;
  displayName: string; // can include spaces and special characters
  programId: string;
  status: string;
  lastEdited: string; // iso-format
  progress: number;
  programLeads: string[] | string;
  level?: string;
  descriptions: ProgramDescriptions;
  insights: ProgramInsights;
  title: string; // snake_case
  programSponsor: string[] | string;
  programPIField: string[] | string;
  completionRate: number; // in percent
  changeDeliveryProgressImage: string;
  recommendedActions: ProgramRecommendedActions;
  sectionTitle: string;
  sectionDescription: string;
  workingBoards: WorkingBoards[];
  programCompletionData: ProgramCompletion;
  upcomingEventsData: UpcomingEvents[];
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
}
