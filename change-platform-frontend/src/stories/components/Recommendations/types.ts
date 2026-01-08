export interface IRecommendations {
  title: string;
  recommendations: {
    title: string;
    description: string;
    whyUseIt: string;
    link: string;
    longFramedActivities?: {
      label: string;
      description: string[];
    }[];
    shortFramedActivities?: string[];
  }[];
}
