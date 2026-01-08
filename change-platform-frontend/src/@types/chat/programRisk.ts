import {
  AnticipatedPerception,
  BusinessImpactRisk,
  EntityRisk,
} from 'src/@types/metricsPanel/entityRisk';

export interface IEntityRiskChat {
  id: string;
  name: string;
  description: string;
  riskProfile: {
    category: EntityRisk;
    score: number;
  };
  riskProfileTrend: number;
  businessImpactRisk: BusinessImpactRisk;
  averageAnticipatedPerception: AnticipatedPerception;
  mitigatedChangeImpacts: number;
  totalChangeImpacts: number;
  changeImpactCount: number;
  changeImpactOverall: number;
  unmitigatedChangeImpacts: number;
  totalPercentOfChangeImpacts: number;
  totalNumOfChangeImpacts: number;
  totalNumOfChangeImpactsEnterprise: number;
}
