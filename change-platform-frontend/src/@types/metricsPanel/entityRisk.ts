export enum EntityRisk {
  LOW_RISK = 'Low',
  MEDIUM_RISK = 'Medium',
  HIGH_RISK = 'High',
}

export type BusinessImpactRisk = EntityRisk;

export enum AnticipatedPerception {
  POSITIVE = 'Positive',
  NEUTRAL = 'Neutral',
  NEGATIVE = 'Negative',
}

export interface IEntityRisk {
  id: string;
  name: string;
  description: string;
  riskProfileLabel: EntityRisk;
  riskProfileScore: number;
  riskProfileTrend: number;
  businessImpactRisk: BusinessImpactRisk;
  averageAnticipatedPerception: AnticipatedPerception;
  mitigatedChangeImpacts: number;
  totalChangeImpacts: number;
  unmitigatedChangeImpacts: number;
}
