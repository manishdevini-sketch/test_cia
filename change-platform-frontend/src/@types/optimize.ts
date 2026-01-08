export interface IActionRecommendationData {
  title: string;
  cardsData: {
    id: string;
    title: string;
    date: string;
    description: string;
    buttonText: string;
    icon: string;
    route: string;
  }[];
}

export interface IChangeIntensityData {
  title: string;
  description: string;
}

export type TOptimize = {
  title: string;
  changeIntensityData: IChangeIntensityData;
  actionRecommendationData: IActionRecommendationData;
};
