// type
import { MetricsPriorityLevel } from 'src/@types/metricsPanel/metricsPriorityLevels';

export enum StakeholderGroupsImpacts {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum StakeholderGroupAverageChangeIntensity {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum StakeholderGroupSignificance {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export enum StakeholderGroupPerception {
  MIXED = 'Mixed',
}

export enum StakeholderGroupsEmployeeSentiment {
  NEGATIVE = 'Negative',
  NEUTRAL = 'Neutral',
  POSITIVE = 'Positive',
}

export enum InfluenceLevel {
  HIGH = 'High',
  MEDIUM = 'Medium',
  LOW = 'Low',
}

export interface IStakeholderGroup {
  id: string;
  title: string;
  priorityLevel: MetricsPriorityLevel;
  changeIntensity: StakeholderGroupAverageChangeIntensity;
  influence: InfluenceLevel;
  numberOfEmployees: string;
  projectCount: number;
  projects: Array<string>;
}
