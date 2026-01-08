// constants
import { EstNoOfEmployees } from 'src/constants/stakeholder';

// type
import { EntityRisk } from 'src/@types/metricsPanel/entityRisk';

export interface StakeholderComparison {
  id: string;
  title: string;
  priorityLevel: EntityRisk;
  numberOfEmployees: EstNoOfEmployees;
  changeIntensity: EntityRisk;
  influence: EntityRisk;
  changeImpactsWithoutComm: number;
  stakeholderCount: number;
  stakeholderOverall: number;
  unmitigatedChangeImpacts: number;
  changeImpactOverall: number;
}
