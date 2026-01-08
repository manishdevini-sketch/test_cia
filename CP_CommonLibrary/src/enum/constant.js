const CRYPTOKEY = {
  CRYPTOKEY: 'CPFRONTENDENV100',
};

const ERROR_LABEL = {
  INVALID_DATA: 'Invalid data provided.',
  FORBIDDEN: 'Forbidden.',
  INTERNAL: 'An error occurred.',
  UNAUTHORIZED: 'Unauthorized. Access token is missing or invalid.',
  INVALID_PARAMS: 'Unknown data provided',
  NOT_FOUND: 'Not Found',
  MISSING_VAR: 'Missing enviornment variables',
};

const USER_ROLES = {
  SUPER_ADMIN: 1,
  CLIENT_ADMIN: 2,
  CLIENT_EDITOR: 3,
  CLIENT_VIEWER: 4,
  PROGRAM_EDITOR: 5,
  PROGRAM_VIEWER: 6,
};

const API_ROLES = Object.freeze({
  Developer: 'Developer_Access',
  EnterpriseAdmin: 'EnterpriseAdmin_Access',
  EnterpriseAdminEditor: 'EnterpriseAdmin_Editor_Access',
  EnterpriseAdminViewer: 'EnterpriseAdmin_Viewer_Access',
  OrganizationEditor: 'Organization_Editor_Access',
  OrganizationMultiOrgEditor: 'Organization_MultiOrgEditor_Access',
  OrganizationViewer: 'Organization_Viewer_Access',
  ProgramEditor: 'Program_Editor_Access',
  ProgramViewer: 'Program_Viewer_Access',
  ProjectEditor: 'Project_Editor_Access',
  ProjectViewer: 'Project_Viewer_Access',
  SuperAdmin: 'SuperAdmin_Access',
});

const riskScorePerceptionOfChange = {
  type: 'PerceptionOfChange',
  project_id: 'ProjectUId',
  stakeholder_id: 'Level04UId',
  perception_of_change_score: 'PerceptionOfChangeScore',
  program_id: 'ProjectProgramUId',
  client_Id: 'ProjectProgramClientUId',
}

const programProjectPhaseStatus = {
  COMPLETED: 'Completed',
  INPROGRESS: 'InProgress',
  DATETIMEFORMAT: 'YYYY-MM-DDTHH:mm:ss',
  HUNDRED: 100,
}

const IDS_LEVEL = Object.freeze({
  Program: 'PROGRAM',
  Project: 'PROJECT',
});

const OptionsEnum = {
  DegreeofImpact: {
    NoImpact: 'No Impact',
    VeryLow: 'Very Low',
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
    VeryHigh: 'Very High',
  },
  RiskLevel: {
    TBD: 'TBD',
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
  },
}

const estimateMap = {
  '1-10': 10,
  '11-50': 50,
  '51-100': 100,
  '101-500': 500,
  '501-2000': 2000,
  '2001-5000': 5000,
  '5001+': 5001,
  TBD: 500, // Handle 'TBD' as well TBD = [101-500] (Default Size)
};

const PERSONA_INFLUENCE_VALUE = {
  LOW1: 1,
  LOW2: 1.67,
  MEDIUM1: 1.68,
  MEDIUM2: 2.33,
  HIGH1: 2.34,
  HIGH2: 3,
};

const PERSONA_IMPACT_VALUE = {
  NO_IMPACT : 0,
  LOW1: 0.01,
  LOW2: 2,
  MEDIUM1: 2.01,
  MEDIUM2: 3,
  HIGH1: 3.01,
  HIGH2: 5,
};

const estimateMultiFactor={
  '[1-10]': 1,
  '[11-50]': 2,
  '[51-100]': 3,
  '[101-500]': 4,
  '[501-2000]': 5,
  '[2001-5000]': 6,
  '5001+': 7,
  'TBD': 4,
}

const empSizeRange = [
  { min: 1, max: 10, label: '[1-10]' },
  { min: 11, max: 50, label: '[11-50]' },
  { min: 51, max: 100, label: '[51-100]' },
  { min: 101, max: 500, label: '[101-500]' },
  { min: 501, max: 2000, label: '[501-2000]' },
  { min: 2001, max: 5000, label: '[2001-5000]' },
  { min: 5001, max: Infinity, label: '5001+' }
];

module.exports = {
  API_ROLES,
  CRYPTOKEY,
  ERROR_LABEL,
  IDS_LEVEL,
  USER_ROLES,
  estimateMultiFactor,
  DEFAULT_TBD_SIZE: '[101-500]',
  Ids_Level_Enterprise: "ENTERPRISE",
  Ids_Level_Program: "PROGRAM",
  Ids_Level_Project: "PROJECT",
  Perception_Of_Change_Neutral: "Neutral",
  Perception_Of_Change_Positive: "Positive",
  Perception_Of_Change_Negative: "Negative",
  Perception_Of_Change_TBD: "TBD",
  Perception_Of_Change_neutral: 'neutral',
  Perception_Of_Change_positive: 'positive',
  Perception_Of_Change_negative: 'negative',
  TBD: "TBD",
  HIGHEST_RANGE: "5001+",
  ONE: 1,
  SEVEN: 7,
  TEN: 10,
  ELEVEN: 11,
  FIFTY: 50,
  FIFTYONE: 51,
  HUNDRED: 100,
  HUNDREDONE: 101,
  FIVEHUNDRED: 500,
  FIVEHUNDREDONE: 501,
  TWOTHOUSAND: 2000,
  TWOTHOUSANDONE: 2001,
  FIVETHOUSAND: 5000,
  MOST: 'MOST',
  LEAST: 'LEAST',
  CalculatedImpact: 'calculatedimpact',
  MostImpactedCI: 'maxImpactedCI',
  MostImpactedCIName: 'maxImpactedCIName',
  score: 'change_impact.score',
  month: 'change_impact.month',
  programProjectPhaseStatus,
  riskScorePerceptionOfChange,
  ActiveStatusUId: '00100000-0000-0000-0000-000000000000',
  INVALIDDATAPROVIDED: 'Invalid data provided',
  ROWSTATUSUIDACTIVE: '00100000-0000-0000-0000-000000000000',
  No_Records: 'No records available!!',
  No_Client: 'No Client data is available!!',
  Impact_Category_NoImpact: 'NoImpact',
  Impact_Category_VeryLow: 'VeryLow',
  Impact_Category_Low: 'Low',
  Impact_Category_Medium: 'Medium',
  Impact_Category_High: 'High',
  Impact_Category_VeryHigh: 'VeryHigh',
  TotalCI_Count: 'TotalCI_count',
  People_Avg: 'peopleAvg',
  Process_Avg: 'processAvg',
  Tech_Avg: 'techAvg',
  OptionsEnum,
  estimateMap,
  averageCategoryScore: 'averageCategoryScore',
  changeImpactLevel: 'changeImpactLevel',
  PERSONA_INFLUENCE_VALUE,
  PERSONA_IMPACT_VALUE,
  DWH_VALUE1: 'client_credentials',
  DWH_VALUE2: 'all-apis',
  MOST_CI_MONTH: 'Most Change Impact this month',
  empSizeRange
};
