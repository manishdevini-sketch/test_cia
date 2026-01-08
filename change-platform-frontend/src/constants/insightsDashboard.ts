// common table util
import { currentMonthsAndNextFourMonthNames } from 'src/utils/generateMonthDates';

export enum ComparisonFieldProgramProject {
  name = 'name',
  riskProfile = 'riskProfile',
  businessImpactRisk = 'businessImpactRisk',
  averageAnticipatedPerception = 'averageAnticipatedPerception',
  unmitigatedChangeImpacts = 'unmitigatedChangeImpacts',
  totalPercentOfChangeImpacts = 'totalPercentOfChangeImpacts',
}

export enum ComparisonFieldStakeholder {
  name = 'title',
  priority = 'priorityLevel',
  estNumberOfEmployees = 'numberOfEmployees',
  changeIntensity = 'changeIntensity',
  influence = 'influence',
  unmitigatedChangeImpacts = 'unmitigatedChangeImpacts',
}

export enum ComparisonFieldCommunication {
  plannedCommsThisMonth = 'thisMonthComms',
  changeImpactsWithoutCommsThisMonth = 'unmitigatedCIThismonth',
  groupWithMostCommsThisMonth = 'groupWithMostCommsThisMonth',
  plannedCommsNextMonth = 'PlannedCommsNextMonth',
  changeImpactsWithoutCommsNextMonth = 'unmitigatedCINextMonth',
  GroupwithMostCommsNextMonth = 'groupwithMostcommsNextMonth',
  enterpriseCommsByProgram = 'enterpriseCommsByProgram',
  commsByProgram = 'commsByProgram',
  commsByProgramProject = 'thisMonthTopComms',
}

// Generate the months dynamically
export const months: string[] = currentMonthsAndNextFourMonthNames();

// Dynamically define the enum
export const ComparisionFieldCommsStakeholder = Object.fromEntries([
  ['project', 'Project'],
  ...months.map((month) => [month, month]),
]);

export const TABLE_HEADER_COLUMNS_COMMSSTAKEHOLDER = [
  { label: 'Project', field: ComparisionFieldCommsStakeholder.project },
  ...months.map((month) => ({
    label: month.charAt(0).toUpperCase() + month.slice(1),
    field: ComparisionFieldCommsStakeholder[month],
  })),
];

export const TABLE_HEADER_COLUMNS_COMMUNICATION = [
  { label: 'Program', field: ComparisonFieldCommunication.enterpriseCommsByProgram },
  { label: 'Planned comms this month', field: ComparisonFieldCommunication.plannedCommsThisMonth },
  {
    label: 'Change impacts w/o comms this month',
    field: ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth,
  },
  {
    label: 'Group with most comms this month',
    field: ComparisonFieldCommunication.groupWithMostCommsThisMonth,
  },
  { label: 'Planned comms next month', field: ComparisonFieldCommunication.plannedCommsNextMonth },
  {
    label: 'Change impacts w/o comms next month',
    field: ComparisonFieldCommunication.changeImpactsWithoutCommsNextMonth,
  },
  {
    label: 'Group with most comms next month',
    field: ComparisonFieldCommunication.GroupwithMostCommsNextMonth,
  },
];

const TABLE_HEADER_COLUMNS = [
  { label: 'Planned comms this month', field: ComparisonFieldCommunication.plannedCommsThisMonth },
  { label: 'Actual comms this month', field: ComparisonFieldCommunication.plannedCommsNextMonth },
  {
    label: 'Change impacts w/o comms this month',
    field: ComparisonFieldCommunication.changeImpactsWithoutCommsThisMonth,
  },
  {
    label: 'Most used channel this month',
    field: ComparisonFieldCommunication.groupWithMostCommsThisMonth,
  },
];

export const TABLE_HEADER_COLUMNS_COMMUNICATION_PROGRAM = [
  { label: 'Project', field: ComparisonFieldCommunication.commsByProgramProject },
  ...TABLE_HEADER_COLUMNS,
];

export const TABLE_HEADER_COLUMNS_COMMUNICATION_PROJECT = [
  { label: 'Stakeholder', field: ComparisonFieldCommunication.commsByProgramProject },
  ...TABLE_HEADER_COLUMNS,
];

export const TABLE_HEADER_COLUMNS_PROJECT = [
  { label: 'Project', field: ComparisonFieldProgramProject.name },
  { label: 'Risk profile', field: ComparisonFieldProgramProject.riskProfile },
  { label: 'Business impact risk', field: ComparisonFieldProgramProject.businessImpactRisk },
  {
    label: 'Avg. anticipated perception',
    field: ComparisonFieldProgramProject.averageAnticipatedPerception,
  },
  {
    label: '% of change impacts w/o communications',
    field: ComparisonFieldProgramProject.unmitigatedChangeImpacts,
  },
  {
    label: '% of total enterprise change impacts',
    field: ComparisonFieldProgramProject.totalPercentOfChangeImpacts,
  },
];

export const TABLE_HEADER_COLUMNS_PROGRAM = [
  { label: 'Program', field: ComparisonFieldProgramProject.name },
  { label: 'Risk profile', field: ComparisonFieldProgramProject.riskProfile },
  { label: 'Business impact risk', field: ComparisonFieldProgramProject.businessImpactRisk },
  {
    label: 'Avg. anticipated perception',
    field: ComparisonFieldProgramProject.averageAnticipatedPerception,
  },
  {
    label: '% of change impacts w/o communications',
    field: ComparisonFieldProgramProject.unmitigatedChangeImpacts,
  },
  {
    label: '% of total enterprise change impacts',
    field: ComparisonFieldProgramProject.totalPercentOfChangeImpacts,
  },
];

export const TABLE_HEADER_COLUMNS_STAKEHOLDER = [
  { label: 'Stakeholder', field: ComparisonFieldStakeholder.name },
  { label: 'Priority', field: ComparisonFieldStakeholder.priority },
  {
    label: 'Estimated number of employees',
    field: ComparisonFieldStakeholder.estNumberOfEmployees,
  },
  { label: 'Change intensity', field: ComparisonFieldStakeholder.changeIntensity },
  { label: 'Influence', field: ComparisonFieldStakeholder.influence },
  // TODO: Temporarily remove this logic for the column [Change impacts without communications] until further specifications and clarification are provided.
  // {
  //   label: 'Change impacts without communications',
  //   field: ComparisonFieldStakeholder.unmitigatedChangeImpacts,
  // },
];

export const priorityOrder = {
  High: 1,
  Medium: 2,
  Low: 3,
};

export enum DiscoverabilityCategory {
  TOP_FOCUS = 'TOP_FOCUS',
  CHANGE_INTENSITY = 'CHANGE_INTENSITY',
  COMMUNICATION = 'COMMUNICATION',
  COMPARISON = 'COMPARISON',
  KNOWLEDGE_BASE = 'KNOWLEDGE_BASE',
  CORBIS = 'CORBIS',
  KNOW_FEEL_DO = 'knowFeelDo',
  KEY_THEMES = 'keyThemes',
  AI_KNOW_FEEL_DO = 'KNOW_FEEL_DO',
  AI_KEY_THEMES = 'KEY_THEMES',
}
