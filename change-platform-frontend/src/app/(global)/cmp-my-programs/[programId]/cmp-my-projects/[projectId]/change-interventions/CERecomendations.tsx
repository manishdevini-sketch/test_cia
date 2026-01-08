'use client';

// components
import { ProjectInsightsList } from 'src/stories/components/ProjectInsights';

// types
import { InsightsCardData } from 'src/@types/project';
import { communicationCERecommendationButton } from 'src/_cmp_static';

interface ICERecommendations {
  programId: string;
  cardData: InsightsCardData[];
}

const CERecommendations = ({ programId, cardData }: ICERecommendations) => (
  <ProjectInsightsList
    programId={programId}
    cardData={cardData}
    altText={communicationCERecommendationButton.text}
  />
);

export default CERecommendations;
