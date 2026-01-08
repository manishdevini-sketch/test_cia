const ChangeImpactsTable = {
  id: 'change_impact_id',
  title: 'Title',
  startDate: 'StartDate',
  summary: 'ChangeSummary',
  currentState: 'CurrentState',
  futureState: 'FutureState',
  owner: 'Owner',
  degreeImpactPeople: 'People',
  degreeImpactProcess: 'Process',
  degreeImpactTech: 'Technology',
  riskLevel: 'RiskLevel',
  riskLikelihood: 'RiskLikelihood',
  endDate: 'EndDate',
  projectDependencies: 'ProjectDependencies',
  notes: 'Notes',
  WORKSTREAMS: 'workstreams',
  STAKEHOLDER_GROUPS: 'stakeholderGroups',
  PERCEPTION_OF_CHANGE_POSITIVE: 'perceptionOfChangePositive',
  PERCEPTION_OF_CHANGE_NEGATIVE: 'perceptionOfChangeNegative',
  PERCEPTION_OF_CHANGE_NEUTRAL: 'perceptionOfChangeNeutral',
  PERCEPTION_OF_CHANGE_TBD: 'perceptionOfChangeTbd',
  CHANGE_IMPACT_TABLE: 'change_impact',
  locations: 'locations',
  additionalLocations: 'additional_locations',
  DATE_FORMAT: 'MM-DD-YYYY',
}

const Notes = {
  ID: 'id',
  noteId: 'noteId',
  Description: 'noteText',
  DateTime: 'noteCreatedAt',
  Author: 'noteAuthorName',
  Emoji: 'noteEmojiReaction',
  Comments: 'comments',
}

const ModificationHistory = {
  ID: 'id',
  modificationId: 'modificationId',
  Description: 'modificationText',
  DateTime: 'modificationCreatedAt',
  Author: 'modificationAuthorName',
  Emoji: 'modificationEmojiReaction',
  Comments: 'comments',
}

const errorMsg = {
  MSG500: 'An error occurred',
  FORMAT: 'Invalid file Format',
  SIZE: 'Invalid file size',
  INVALID: 'Invalid data provided',
  NOTFOUND: 'Data not found',
  FILENOTFOUND: 'File not found',
  FORBIDDEN: 'Forbidden',
  UNKNOWN: 'Unknown data provided',
  UNAUTHORIZED: 'Unauthorized. Access token is missing or invalid.',
  InvalidAlphaNumericInputMessage:
    'Invalid input. Only letters and punctuation are allowed.',
  InvalidSpacesAlphaNumericInputMessage:
    'Invalid input. Only letters, whitespace characters, and punctuation are allowed.',
  PipeCharacter: "The use of character '|' is not allowed in ",
  InvalidTopic: 'This file is for a different topic. Please upload the correct one.',
  InvalidProject: 'This file is for a different project. Please upload the correct one.',
  InvalidFileType: 'Invalid file type. Please upload a CSV file.',
  NoChangesDetected: 'No updates detected. Please use Action Type to indicate any edits or additions.'
}

const CONTAINER_NAMES = {
  New: 'bulkupload-new',
  Completed: 'bulkupload-completed',
  Error: 'bulkupload-error',
  Template: 'download-template',
}

const LOCATION_LEVEL = {
  Location1: 'Location1',
  Location2: 'Location2',
  Location3: 'Location3',
  Location: 'Location'
}

const StakeholderGroup = {
  STAKEHOLDER_GROUP_ID: 'StakeholderGroupID',
  STAKEHOLDER_GROUP: 'StakeholderGroup',
  STAKEHOLDER_GROUP_FIELD: 'Level04',
}

const roles = {
  SUPER_ADMIN: 1,
  CLIENT_ADMIN: 2,
  CLIENT_EDITOR: 3,
  CLIENT_VIEWER: 4,
  PROGRAM_EDITOR: 5,
  PROGRAM_VIEWER: 6,
}

const supportedMimeTypes = ['text/csv'];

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
  CIStatus: {
    Draft: 'Draft',
    ReadyForReview: 'Ready for review',
    PendingApproval: 'Pending approval',
    Approved: 'Approved',
    Descoped: 'Descoped'
  },
  CIState: {
    EndState: 'End State',
    InterimState: 'Interim State'
  },
  AssignedInterventions: {
    ChangeNetwork: 'Change network',
    CommunicationsEngagement: 'Communications and engagement',
    CultureBehavior: 'Culture and behavior',
    Leadership: 'Leadership alignment',
    OpModel: 'Operating model',
    Process: 'Process',
    Training: 'Training',
    Other: 'Other',
    None: 'None'
  },
  actionType: {
    Add: 'Add',
    Delete: 'Delete',
    Edit: 'Edit',
    NoChange: 'No Change',
  }
}

const level = {
  PROGRAM: 'PROGRAM',
  PROJECT: 'PROJECT',
}

const BPH_LEVEL = {
  ProcessLevel1: 'ProcessLevel1',
  ProcessLevel2: 'ProcessLevel2',
  ProcessLevel3: 'ProcessLevel3',
}

const CLIENT_LABEL = {
  Level01: 'Level01',
  Level02: 'Level02',
  Level03: 'Level03',
}

const TEMPLATE_QUERY_TYPE = {
  RAW: 'raw',
  EXCEL: 'excel',
}

const ERROR_MESSAGE = {
  IS_REQUIRED: 'is required',
  MUST_BE_VALID: 'must be',
  MUST_MATCH_PATTERN: 'pattern',
  NOT_ALLOWED: 'not allowed',
}

const DATE_FORMAT = {
  YYYY_MM_DD: 'YYYY-MM-DD',
  ISO_FORMAT: 'YYYY-MM-DDTHH:mm:ss.sssZ',
}

const keyName = {
  people: 'Degree Of Impact: People',
  technology: 'Degree Of Impact: Technology',
  process: 'Degree Of Impact: Process',
}
const joiErrMsg = {
  requiredField: ' is required',
  changeImpactReq: 'Change Impact is required',
  max240: ' name cannot exceed 240 characters.',
  startDate: 'StartDate',
  max2000: ' cannot exceed 2000 characters',
  maxCurrentState: 'Current State cannot exceed 2000 characters',
  maxFutureState: 'Future State cannot exceed 2000 characters',
  max255: ' cannot exceed 255 characters',
  maxOwner: 'Owner cannot exceed 255 characters',
  level04Req: 'Level 4 is required',
  degreeValue: ' value is not valid',
  riskValue: 'Risk Level value is not valid',
  riskLikelihoodValue: 'Risk Likelihood value is not valid',
  maxNotes: 'Notes cannot exceed 4000 characters',
  empty: ' cannot be empty/null',
  validGuid: ' must be a valid guid',
  dropdown: 'Please select a value from the dropdown of ',
  stringBase: ' value must be a string',
  numberBase: ' value must be a number',
  ownerObj: 'A maximum of 20 owners can be added for a change impact.',
  PipeCharacter: "The use of character '|' is not allowed in ",
  string: ' must be a string',
  object: ' must be an object',
  array: ' must be an array',
  required: ' is required',
  guid: ' must be a valid GUID'
}


const columns = {
  changeSummary: 'Change Summary',
  employeeExperience: "Degree of Impact: People Employee experience",
  leadership: "Degree of Impact: People Leadership",
  cultureAndBehavior: "Degree of Impact: People Culture and Behavior Change",
  learningOrSkilling: "Degree of Impact: People Learning/Skilling",
  IDE: "Degree of Impact: People IDE",
  dataAndAnalytics: "Degree of Impact: Technology Data & Analytics",
  insightsAndReporting: "Degree of Impact: Technology Insights & Reporting",
  security: "Degree of Impact: Technology Security",
  systemsAndPlatforms: "Degree of Impact: Technology Systems & Platforms",
  toolsAndTemplates: "Degree of Impact: Technology Tools & Templates",
  opModel: "Degree of Impact: Process Op model",
  processAndProcedures: "Degree of Impact: Process Process & Procedures",
  orgDesign: "Degree of Impact: Process Org design",
  rolesAndResponsibilities: "Degree of Impact: Process Roles & Responsibilities",
  waysOfWorking: "Degree of Impact: Process Ways of Working",
  governance: "Degree of Impact: Process Governance",
  sustainability: "Degree of Impact: Process Sustainability",
}

const aiColumns = {
  "EmployeeExperience": "Degree of Impact: People Employee experience",
  "Leadership": "Degree of Impact: People Leadership",
  "CultureAndBehavior": "Degree of Impact: People Culture and behavior", 
  "LearningOrSkilling": "Degree of Impact: People Learning and skilling",
  "IDE": "Degree of Impact: People Inclusion and diversity",
  "DataAndAnalytics": "Degree of Impact: Technology Data and analytics",
  "InsightsAndReporting": "Degree of Impact: Technology Insights and reporting",
  "Security": "Degree of Impact: Technology Security",
  "SystemsAndPlatforms": "Degree of Impact: Technology Systems and platforms",
  "ToolsAndTemplates": "Degree of Impact: Technology Tools and templates",
  "OpModel": "Degree of Impact: Process Operating model",
  "ProcessAndProcedures": "Degree of Impact: Process Process and procedures",
  "OrgDesign": "Degree of Impact: Process Organizational design",
  "RolesAndResponsibilities": "Degree of Impact: Process Roles and responsibilities",
  "WaysOfWorking": "Degree of Impact: Process Ways of working",
  "Governance": "Degree of Impact: Process Governance",
  "Sustainability": "Degree of Impact: Process Sustainability",
  "People": "Degree of Impact: People",
  "DegreeOfImpactProcess": "Degree of Impact: Process",
  "Technology": "Degree of Impact: Technology",
}

const ParentChildCategories = {
  "People": ["EmployeeExperience", "Leadership", "CultureAndBehavior", "LearningOrSkilling", "IDE"],
  "Process": ["OpModel", "ProcessAndProcedures", "OrgDesign", "RolesAndResponsibilities", "WaysOfWorking", "Governance", "Sustainability"],
  "Technology": ["DataAndAnalytics", "InsightsAndReporting", "Security", "SystemsAndPlatforms", "ToolsAndTemplates"]
}

const TableColumns = {
  "ChangeSummary": "Change Summary",
  "EmployeeExperience": "Degree of Impact: People Employee experience",
  "Leadership": "Degree of Impact: People Leadership",
  "CultureAndBehavior": "Degree of Impact: People Culture and behavior",
  "LearningOrSkilling": "Degree of Impact: People Learning and skilling",
  "IDE": "Degree of Impact: People Inclusion and diversity",
  "DataAndAnalytics": "Degree of Impact: Technology Data and analytics",
  "InsightsAndReporting": "Degree of Impact: Technology Insights and reporting",
  "Security": "Degree of Impact: Technology Security",
  "SystemsAndPlatforms": "Degree of Impact: Technology Systems and platforms",
  "ToolsAndTemplates": "Degree of Impact: Technology Tools and templates",
  "OpModel": "Degree of Impact: Process Operating model",
  "ProcessAndProcedures": "Degree of Impact: Process Process and procedures",
  "OrgDesign": "Degree of Impact: Process Organizational design",
  "RolesAndResponsibilities": "Degree of Impact: Process Roles and responsibilities",
  "WaysOfWorking": "Degree of Impact: Process Ways of working",
  "Governance": "Degree of Impact: Process Governance",
  "Sustainability": "Degree of Impact: Process Sustainability",
  "FileProcessingDetailUId": "fileProcessingDetailUId",
  "AIRequired": "AIRequired",
  "AIStatus": "AIStatus",
  "AIGeneratedfields": "AIGeneratedfields",
  "CurrentState": "Current State",
  "FutureState": "Future State",
  "People": "Degree of Impact: People",
  "Technology": "Degree of Impact: Technology",
  "DegreeOfImpactProcess": "Degree of Impact: Process",
  "StartDate": "Start Date",
  "EndDate": "End Date",
  "RiskLevel": "Risk Level",
  "RiskLikelihood": "Risk Likelihood",
  "ProjectDependencies": "Project Dependencies",
  "Notes": "Notes",
  "Workstreams": "Workstreams",
  "PerceptionOfChangePositive": "Perception of Change - Positive",
  "PerceptionOfChangeNegative": "Perception of Change - Negative",
  "PerceptionOfChangeNeutral": "Perception of Change - Neutral",
  "ImpactID": "Impact ID",
  "CIState": "Change Impact State",
  "CIStatus": "Change Impact Status",
  "AssignedInterventions": "Assigned Interventions",
  "ErrorDescription": 'Error Description',
  "ActionType" : "Action Type"
}

const rowStatus = {
  draft: "Draft",
  inProgress: "InProgress",
  completed: "Completed",
  failed: "Failed"
}

const perceptionLevel = {
  Positive: 'Positive',
  Negative: 'Negative',
  Neutral: 'Neutral',
};

const PerceptionScale = {
  "Postive": 3,
  "Neutral": 4,
  "Negative": 5,
  "ChangeImpactAllCases": 8
}

const impactRange = {
  "No Impact": 0,
  "Very Low": 1,
  "Low": 2,
  "Medium": 3,
  "High": 4,
  "Very High": 5
}

const LevelRange = {
  "No Impact": 0,
  "Very Low": 1,
  "Low": 2,
  "Medium": 3,
  "High": 4,
  "Very High": 5,
  "Postive": 3,
  "Neutral": 4,
  "Negative": 5,
  "ChangeImpactAllCases": 8
}

const attributeWeights = {
  "ChangeImpacts": 4,
  "StakeholderPerception": 3,
  "People": 2.9,
  "Process": 2.8,
  "Technology": 2.7,
  "Leadership": 2.6,
  "CultureBehaviorChange": 2.5,
  "RolesResponsibilities": 2.4,
  "LearningSkilling": 2.3,
  "OpModel": 2.2,
  "SystemPlatform": 2.1,
  "WorkingWays": 2,
  "OrgDesign": 1.9,
  "EmployeeExperience": 1.8,
  "ProcessProcedure": 1.7,
  "Governance": 1.6,
  "Security": 1.5,
  "DataAnalytics": 1.4,
  "InsightsReporting": 1.3,
  "Ide": 1.2,
  "Sustainability": 1.1,
  "ToolsTemplate": 1
}

const invalidInputJoiValidation = {
  notValidValue: ' is not valid or does not exist.',
  alreadyExists: ' already exists.',
  restrictedCharacter: ' contains restricted characters (e.g.<comma> "|") or combinations that may cause data processing errors or security risks.',
  restrictedCharacterOne: ' contains restricted characters (e.g.<comma> "|") or combinations that may cause data processing errors or security risks.',
  invalidCharacterInDropdown: ' contains restricted characters (e.g.<comma> "|") or combinations that may cause data processing errors or security risks. Select options from the list.',
  restrictedCharacterInDropdown: ' contains restricted characters (e.g.<comma> "|") or combinations that may cause data processing errors or security risks. Select options from the dropdown.',
  invalidAssignedInterventionInDropdown: ' should contain characters (letters<comma> numbers<comma> symbols<comma> or spaces) instead of numbers or booleans.',
  valueShouldBeList: 'should be provided as a list.',
  numberLimit: ' must be a number between 0 and 100.',
  unique: ' values must be unique for this group.',
  uniqueName: ' name must be unique.',
  spErrorMessage: ' is invalid. Select options from the list.',
  invalidActionType: ' contains an invalid entry. Select an option from the dropdown.',
  alphanumericCharacter:' must include a mix of letters<comma> numbers<comma> symbols<comma> or spaces and cannot be limited to only numbers or boolean values'
}

const invalidFormatValidation = {
  invalidDateFormat:'Dates must be in the MM/DD/YYYY format (U.S. English).',
  invalidDateRange: 'Invalid date range. Start Date must be before End Date.',
  EndDateCheck: 'Invalid date range. End Date must be equal to or later than Start Date.',
  alphanumericCharacter:' must include a mix of letters<comma> numbers<comma> symbols<comma> or spaces and cannot be limited to only numbers or boolean values.',
}

const validationErrorTypebox = ["invalidInputJoiValidation","missingValueJoiValidation", "exceedCharacters"]
  
const validationErrorComment = {
  invalidInputJoiValidation: 'contain data that is either invalid or in an incorrect format',
  missingValueJoiValidation: 'contain missing values',
  exceedCharacters: 'contain data that exceeds the character limit',
};

const missingValueJoiValidation = {
  requireField: ' is a required field and cannot be empty.',
  dropDownRequiredField: ' is a required field and cannot be empty. Select an option from the dropdown.',
  dropDownListRequiredField: ' is a required field and cannot be empty. Select options from the list.',
  invalidAdditionalLocationDetail: 'Additional location details are missing. Ensure stakeholder groups and locations are not empty.',
};
  
const exceedCharacters = {
    limit200Char: ' cannot exceed 200 characters.',
    limitTotal255Char: ' cannot exceed total of 255 characters.',
    limit240Char: ' cannot exceed 240 characters.',
    limit2000Char: ' cannot exceed 2000 characters.',
    limit4000Char: ' cannot exceed total of 4000 characters.',
    limit3Numbers: ' cannot exceed 3 numbers.',
    limit4800Char : ' cannot exceed total of 4800 characters.'
};

const CI_TEMPLATE_FIELD = {
  IMPACT_ID: 'Impact ID',
  TITLE: 'Title',
  CHANGE_SUMMARY: 'Change Summary',
  CURRENT_STATE: 'Current State',
  FUTURE_STATE: 'Future State',
  OWNER: 'Owner',
  PERSONA: 'Persona',
  POC_POSITIVE: 'Perception of Change - Positive',
  POC_NEGATIVE: 'Perception of Change - Negative',
  POC_NEUTRAL: 'Perception of Change - Neutral',
  PEOPLE: 'Degree of Impact: People',
  TECHNOLOGY: 'Degree of Impact: Technology',
  PROCESS: 'Degree of Impact: Process',
  START_DATE: 'Start Date',
  END_DATE: 'End Date',
  RISK_LEVEL: 'Risk Level',
  RISK_LIKELIHOOD: 'Risk Likelihood',
  WORKSTREAMS: 'Workstreams', 
  PROJECT_DEP: 'Project Dependencies',
  NOTES: 'Notes',
  CI_STATUS: 'Change Impact Status',
  CI_STATE: 'Change Impact State',
  ASSIGNED_INTERVENTIONS: 'Assigned Interventions',
  ACTION_TYPE: 'Action Type',
}

module.exports = {
  attributeWeights,
  perceptionLevel,
  PerceptionScale,
  impactRange,
  LevelRange,
  aiColumns,
  TableColumns,
  rowStatus,
  Ids_Level_Enterprise: 'ENTERPRISE',
  Ids_Level_Program: 'PROGRAM',
  Ids_Level_Project: 'PROJECT',
  Perception_Of_Change_Neutral: 'Neutral',
  Perception_Of_Change_Positive: 'Positive',
  Perception_Of_Change_Negative: 'Negative',
  Perception_Of_Change_neutral: 'neutral',
  Perception_Of_Change_positive: 'positive',
  Perception_Of_Change_negative: 'negative',
  Perception_Of_Change_TBD: 'TBD',
  No_Records: 'No records available!!',
  Imapct_Category_NoImpact: 'No Impact',
  Imapct_Category_VeryLow: 'Very Low',
  Imapct_Category_Low: 'Low',
  Imapct_Category_Medium: 'Medium',
  Imapct_Category_High: 'High',
  Imapct_Category_VeryHigh: 'Very High',
  TotalCI_Count: 'TotalCI_count',
  People_Avg: 'peopleAvg',
  Process_Avg: 'processAvg',
  Tech_Avg: 'techAvg',
  Experience_Avg: 'employeeexperienceAvg',
  Leadership_Avg: 'leadershipAvg',
  CultureBehavior_Avg: 'cultureBehaviorChangeAvg',
  LearningSkill_Avg: 'learningSkillingAvg',
  IDE_Avg: 'ideAvg',
  OPModel_Avg: 'opModelAvg',
  ProcessProcedure_Avg: 'processProceduresAvg',
  OrgDesign_Avg: 'orgDesignAvg',
  RolesResponsibility_Avg: 'rolesResponsibilitiesAvg',
  WorkingWays_Avg: 'workingWaysAvg',
  Governance_Avg: 'governanceAvg',
  Sustainability_Avg: 'sustainabilityAvg',
  DataAnalytics_Avg: 'dataAnalyticsAvg',
  InsightsReporting_Avg: 'insightsReportingAvg',
  Security_Avg: 'securityAvg',
  SystemPlatform_Avg: 'systemPlatformAvg',
  ToolsTemplate_Avg: 'toolsTemplateAvg',
  ChangeImpactsTable,
  Project_Id: 'ProjectUId',
  Dependencies: 'dependencies',
  Count: 'Count',
  RiskCount: 'RiskCount',
  CalculatedImpact: 'calculatedimpact',
  MostImpactedCI: 'maxImpactedCI',
  MostImpactedCIName: 'maxImpactedCIName',
  TBD: 'TBD',
  HIGHEST_RANGE: '5001+',
  ONE: 1,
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
  PERCEPTION_NEUTRAL: 1,
  PERCEPTION_NEGATIVE: 2,
  PERCEPTION_POSITIVE: 3,
  Notes,
  ModificationHistory,
  GuidPattern: /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
  errorMsg,
  CONTAINER_NAMES,
  LOCATION_LEVEL,
  TemplateName: 'ChangeImpact-Export.xlsm',
  StakeholderGroup,
  OptionsEnum,
  roles,
  FileType: 'csv',
  level,
  BPH_LEVEL,
  CLIENT_LABEL,
  TEMPLATE_QUERY_TYPE,
  ERROR_MESSAGE,
  MULTILINE_ALPHA_NUMERIC_PATTERN:  /^(?!\d+$)[\s\w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  ALPHA_NUMERIC_PATTERN: /^(?!\d+$)[ \w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  DATE_FORMAT,
  RowStatusId: '00100000-0000-0000-0000-000000000000',
  InActiveRowStatusId: '00200000-0000-0000-0000-000000000000',
  ErrorDescription: 'Error Description',
  StartDate: 'Start Date',
  EndDate: 'End Date',
  TemplateDateFormat: 'MM/DD/YYYY',
  joiErrMsg,
  keyName,
  TABLE_CACHE_TTL: 60 * 60 * 24 * 30, // 30 days
  supportedMimeTypes,
  ParentChildCategories,
  NO_PIPE_PATTERN:/^[^|]*$/,
  OnlyOnePipeAllowed:/^(?!\|)(?!.*\|\|)(?!.*\|$).*$/,
  Delimiter:'|',
  invalidInputJoiValidation,
  missingValueJoiValidation,
  exceedCharacters,
  CI_TEMPLATE_FIELD,
  validationErrorTypebox,
  validationErrorComment,
  invalidFormatValidation
}
