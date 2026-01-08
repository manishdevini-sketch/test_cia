export enum RiskStatus {
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum RiskScore {
  TBD = 'TBD',
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum RiskLevel {
  TBD = 'TBD',
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum RiskLikelihood {
  TBD = 'TBD',
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
}

export enum DegreeImpactPeople {
  Select = 'Select Impact',
  NoImpact = 'No Impact',
  VeryLow = 'Very Low',
  Low = 'Low',
  Medium = 'Medium',
  VeryHigh = 'Very High',
  High = 'High',
  CalculateWithAi = 'Calculate with AI',
}

export enum DegreeImpactProcess {
  Select = 'Select',
  NoImpact = 'No Impact',
  VeryLow = 'Very Low',
  Low = 'Low',
  Medium = 'Medium',
  VeryHigh = 'Very High',
  High = 'High',
  CalculateWithAi = 'Calculate with AI',
}

export enum DegreeImpactTech {
  Select = 'Select',
  NoImpact = 'No Impact',
  VeryLow = 'Very Low',
  Low = 'Low',
  Medium = 'Medium',
  VeryHigh = 'Very High',
  High = 'High',
  CalculateWithAi = 'Calculate with AI',
}

export enum SubcategoriesEnum {
  NoImpact = 'No Impact',
  VeryLow = 'Very Low',
  Low = 'Low',
  Medium = 'Medium',
  VeryHigh = 'Very High',
  High = 'High',
  CalculateWithAi = 'Calculate with AI',
}
export enum PerceptionChange {
  Positive = 'Positive',
  Negative = 'Negative',
  Neutral = 'Neutral',
  TBD = 'TBD',
  None = '',
}

export enum ImpactLevel {
  NoImpact = 'No Impact',
  VeryLow = 'Very Low',
  Low = 'Low',
  Medium = 'Medium',
  High = 'High',
  VeryHigh = 'Very High',
  TBD = 'TBD',
}

export enum TabActiveLevel {
  Level1 = 'level1',
  Level2 = 'level2',
  Level3 = 'level3',
  level4 = 'level4',
}

export enum Perception {
  Positive = 'Positive',
  Neutral = 'Neutral',
  Negative = 'Negative',
}

export const RESET_FILTER = 'Reset filters';

export enum LevelKey {
  LEVEL_1_KEY = 'level_1',
  LEVEL_2_KEY = 'level_2',
  LEVEL_3_KEY = 'level_3',
}

export enum ChangeImpactStatus {
  Draft = 'Draft',
  ReadyForReview = 'Ready for review',
  PendingApproval = 'Pending approval',
  Approved = 'Approved',
  Descoped = 'Descoped',
}

export enum ChangeImpactState {
  EndState = 'End state',
  InterimState = 'Interim state',
}

export enum AssignedIntervention {
  CHANGE_NETWORK_ACTIVITIES = 'Change network activities',
  COMMUNICATIONS_AND_ENGAGEMENT = 'Communications and engagement',
  CULTURE_AND_BEHAVIOR = 'Culture and behavior',
  INTERNAL_ALIGNMENT = 'Internal alignment',
  OPERATING_MODEL = 'Operating model',
  PROCESS = 'Process',
  OTHER = 'Other',
  NONE = 'None',
  ADOPTION_MEASUREMENT = 'Adoption measurement',
  EXTERNAL_STAKEHOLDERS = 'External stakeholders',
  LABOR_RELATIONS = 'Labor relations',
  LEARNING = 'Learning',
  TALENT_AND_SKILLING = 'Talent and skilling',
}
