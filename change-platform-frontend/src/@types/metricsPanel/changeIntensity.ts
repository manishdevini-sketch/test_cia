export interface IChangeIntensity {
  mostImpactedStakeholderGroupCurrentMonth: { name: string; id: string } | null;
  mostImpactedStakeholderGroupNextMonth: { name: string; id: string } | null;
  mostImpactedStakeholderGroupOverallToDate: { name: string; id: string } | null;
  peakPeriod: IChangeIntensityPeriod;
  period: Array<IChangeIntensityPeriod>;
}

export interface IChangeIntensityPeriod {
  averageChangeIntensity: number;
  forecast: boolean;
  percentageChangeFromPrevious: number;
  periodEndDate: string;
  periodStartDate: string;
}

export enum ChangeIntensityRisk {
  VERY_HIGH = 'Very high',
  MEDIUM = 'Medium',
}
