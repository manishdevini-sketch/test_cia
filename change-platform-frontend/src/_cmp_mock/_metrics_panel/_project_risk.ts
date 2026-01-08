import { EntityRisk, AnticipatedPerception } from 'src/@types/metricsPanel/entityRisk';

const { HIGH_RISK, MEDIUM_RISK, LOW_RISK } = EntityRisk;

export const mockProjectRiskProfiles: Array<any> = [
  {
    id: '92DBDB72-FB83-47E4-A61E-DB3E3B194D40',
    name: 'Digital Supply Chain',
    riskProfileLabel: HIGH_RISK,
    riskProfileScore: 90,
    riskProfileTrend: 1,
    businessImpactRisk: HIGH_RISK,
    averageAnticipatedPerception: AnticipatedPerception.POSITIVE,
    mitigatedChangeImpacts: 62,
    totalChangeImpacts: 40,
  },
  {
    id: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2741',
    name: 'Digital Finance',
    riskProfileLabel: MEDIUM_RISK,
    riskProfileScore: 55,
    riskProfileTrend: 0,
    businessImpactRisk: HIGH_RISK,
    averageAnticipatedPerception: AnticipatedPerception.NEGATIVE,
    mitigatedChangeImpacts: 83,
    totalChangeImpacts: 30,
  },
  {
    id: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2742',
    name: 'Product Development',
    riskProfileLabel: MEDIUM_RISK,
    riskProfileScore: 50,
    riskProfileTrend: 0,
    businessImpactRisk: LOW_RISK,
    averageAnticipatedPerception: AnticipatedPerception.NEUTRAL,
    mitigatedChangeImpacts: 65,
    totalChangeImpacts: 10,
  },
  {
    id: '9379F6D6-DABE-4FFF-A9A4-CCA9B83C2743',
    name: 'Smart Services',
    riskProfileLabel: MEDIUM_RISK,
    riskProfileScore: 14,
    riskProfileTrend: 1,
    businessImpactRisk: MEDIUM_RISK,
    averageAnticipatedPerception: AnticipatedPerception.NEUTRAL,
    mitigatedChangeImpacts: 71,
    totalChangeImpacts: 20,
  },
];
