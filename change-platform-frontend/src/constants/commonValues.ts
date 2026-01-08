import { AssignedIntervention } from 'src/constants/changeImpact';

export enum EstNoOfEmployees {
  TBD = 'TBD',
  '[1-10]' = '[1-10]',
  '[11-50]' = '[11-50]',
  '[51-100]' = '[51-100]',
  '[101-500]' = '[101-500]',
  '[501-2000]' = '[501-2000]',
  '[2001-5000]' = '[2001-5000]',
  '[5001+]' = '5001+',
  '0-10' = '0-10',
}

export const tableSizeTotalLimit = 150;

export const totalTimeoutValue = {
  success: 5000,
  error: 10000,
  warning: 5000,
  info: 5000,
};

export enum TableType {
  CHANGE_IMPACTS = 'change_impacts',
  STAKEHOLDER = 'stakeholder',
  COMMUNICATIONS = 'communications',
}

export enum StatusEnum {
  VeryHigh = 'Very High',
  High = 'High',
  Medium = 'Medium',
  Low = 'Low',
  VeryLow = 'Very Low',
  NoImpact = 'No Impact',
  // add more here
}

export enum SIZES {
  MEDIUM = 'medium',
  SMALL = 'small',
}

export enum Sentiment {
  TBD = 'tbd',
  NEGATIVE = 'negative',
  NEUTRAL = 'neutral',
  POSITIVE = 'positive',
}

export const riskColumns = [
  'degreeOfImpactPeople',
  'riskLevel',
  'degreeOfImpactTechnology',
  'degreeOfImpactProcess',
  'riskLikelihood',
  'CultureBehavior',
  'DataAnalytics',
  'EmployeeExperience',
  'Governance',
  'InclusioAndDiversity',
  'InsightsReporting',
  'Leadership',
  'LearningSkilling',
  'OperationalModel',
  'OrgDesign',
  'ProcessProcedures',
  'RolesResponsibilities',
  'Security',
  'Sustainability',
  'SystemPlatform',
  'ToolsTemplate',
  'WaysOfWorking',
  'riskScore',
  'ciPeople',
  'ciProcess',
  'ciTechnology',
  'influence',
  'impact',
];

export const specialAttributes = [
  'workstreams',
  'locations',
  'location2Ids',
  'location3Ids',
  'location1',
  'location2',
  'location3',
  'businessProcessLevel1',
  'businessProcessLevel2',
  'businessProcessLevel3',
];

export enum sortDirection {
  ASC = 'asc',
  DESC = 'desc',
}

export const sortOrderAssertedInvention = [
  AssignedIntervention.ADOPTION_MEASUREMENT,
  AssignedIntervention.CHANGE_NETWORK_ACTIVITIES,
  AssignedIntervention.COMMUNICATIONS_AND_ENGAGEMENT,
  AssignedIntervention.CULTURE_AND_BEHAVIOR,
  AssignedIntervention.EXTERNAL_STAKEHOLDERS,
  AssignedIntervention.INTERNAL_ALIGNMENT,
  AssignedIntervention.LABOR_RELATIONS,
  AssignedIntervention.LEARNING,
  AssignedIntervention.OPERATING_MODEL,
  AssignedIntervention.PROCESS,
  AssignedIntervention.TALENT_AND_SKILLING,
  AssignedIntervention.OTHER,
  AssignedIntervention.NONE,
];

export const changeImpactStatuses = [
  'Draft ',
  'Ready for review',
  'Pending approval',
  'Approved',
  'Descoped',
];
export const changeImapctstates = ['End state', 'Interim state'];
