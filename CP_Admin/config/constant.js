const { invalid } = require("joi")
const config = require("../config")

const ChangeImpactsTable = {
  changeImpactId: 'change_impact_id',
  title: 'title',
  startDate: 'start_date',
  changeSummary: 'change_summary',
  currentState: 'current_state',
  futureState: 'future_state',
  owner: 'owner',
  people: 'people',
  process: 'process',
  technology: 'technology',
  riskLevel: 'risk_level',
  riskLikelihood: 'risk_likelihood',
  endDate: 'end_date',
  projectDependencies: 'project_dependencies',
  notes: 'notes',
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
  NO_RECORD: 'No_Records',
}

const UTC_DATE_FORMAT = {
  ISO_FORMAT: 'YYYY-MM-DDTHH:mm:ss.sssZ',
}

const PROCESS_LEVEL = {
  Level1: 'ProcessLevel1',
  Level2: 'ProcessLevel2',
  Level3: 'ProcessLevel3',
}

const PROCESS_LEVEL_SP = {
  Level1: 'level1',
  Level2: 'level2',
  Level3: 'level3',
}

const DB_CONFIG = {
  HOST_NAME: process.env.HOST_NAME ?? '',
  DB_NAME: process.env.DB_NAME ?? '',
  DB_USERNAME: process.env.DB_USERNAME ?? '',
  DB_PASSWORD: process.env.DB_PASSWORD ?? '',
}

const roles = {
  SUPER_ADMIN: 1,
  CLIENT_ADMIN: 2,
  CLIENT_EDITOR: 3,
  CLIENT_VIEWER: 4,
  PROGRAM_EDITOR: 5,
  PROGRAM_VIEWER: 6,
}

const stakeholder = {
  stakeholderId: 'StakeholderID',
  stakeholderGroupName: 'StakeholderGroupName',
  groupDesc: 'GroupDesc',
  motivationsDesc: 'MotivationsDesc',
  concernsDesc: 'ConcernsDesc',
  estNumOfEmp: 'Estimatenumberofemployees',
  location: 'Geography',
  tgpsLink: 'TGPSLink',
  tgpsMapZone: 'TGPSMapZone',
  influenceLevel: 'InfluenceLevel',
  involvement: 'Involvement',
  reasonForModification: 'ReasonForModification',
  subBusinessAreaId: 'SubBusinessAreaId',
}

const IMPACT_CATEGORY = {
  Impact_Category_NoImpact: 'No impact',
  Impact_Category_VeryLow: 'Very low',
  Impact_Category_Low: 'Low',
  Impact_Category_Medium: 'Medium',
  Impact_Category_High: 'High',
  Impact_Category_VeryHigh: 'Very high',
}
const getScoreValue = {
  Low: 1,
  Medium: 2,
  High: 3,
}

const Roles = {
  ID: 'roleId',
  Role: 'role',
}

const Organization = {
  ORGANIZATION_NAME: 'OrganizationName',
  ORGANIZATION_ID: 'OID',
  Industry: 'Industry',
}

const Project = {
  PROJECT_NAME: 'Name',
  PROJECT_ID: 'ProjectUID',
  PROGRAM_ID: 'ProgramUId',
}

const Client = {
  CLIENT_NAME: 'name',
  CREATED_BY: 'createdBy',
}

const Program = {
  PROGRAM_ID: 'ProgramUId',
  PROGRAM_NAME: 'Name',
  CLIENT_ID: 'ClientUId',
}

const program = {
  programName: 'ProgramName',
  enterpriseId: 'EnterpriseId',
  description: 'Description',
  sponsor: 'Sponsor',
  programLead: 'ProgramLead',
  programId: 'ProgramId',
  clientId: 'ClientId',
  phase: 'Phase',
  phaseDesc: 'PhaseDesc',
  startDate: 'StartDate',
  endDate: 'EndDate',
  phaseId: 'PhaseID',
}

const rowStatus = {
  ACTIVE: 'Active',
  INACTIVE: 'Inactive',
}

const riskScoreProjectDependency = {
  type: 'ProjectDependency',
  project_id: 'ProjectUId',
  program_id: 'Project.ProgramUId',
  client_id: 'Project.Program.ClientUId',
}

const riskScoreChangeImpactRisk = {
  type: 'ChangeImpactRisk',
  project_id: 'ProjectId',
  program_id: 'ProgramId',
}

const riskScoreUnmitigatedChangeImpact = {
  type: 'UnmitigatedChangeImpact',
  project_id: 'ProjectUId',
  program_id: 'ProgramUId',
  client_id: 'ClientUId',
}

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

const errorMsg = {
  MSG500: 'An error occurred',
  FORMAT: 'Invalid file Format',
  SIZE: 'File size is too large. Please select one 10 MB or smaller.',
  INVALID: 'Invalid data provided',
  NOTFOUND: 'Data not found',
  FILENOTFOUND: 'File not found',
  FORBIDDEN: 'Forbidden',
  UNKNOWN: 'Unknown data provided',
  UNAUTHORIZED: 'Unauthorized. Access token is missing or invalid.',
  NOTALLOWED: 'not allowed',
  MANDATORY_FIELD_ERROR: 'One or More mandatory field is empty or invalid',
  InvalidTopic: 'This file is for a different topic. Please upload the correct one.',
  InvalidProject: 'This file is for a different project. Please upload the correct one.',
  InvalidFileType: 'Invalid file type. Please upload a CSV file.',
  InvalidCompany: 'This file is for a different company. Please upload the correct one.',
}

const pageType = {
  PROJECT: 'project',
  PROGRAM: 'program',
  STAKEHOLDER: 'stakeholder',
  CHANGEIMPACT: 'change_impact',
  CHANGEIMPACTV3: 'changeimpact',
  COMMUNICATION: 'communication',
  COMMUICATIONDETAILS: 'communicationdetails'
}
const OrganizationLevel = {
  LEVEL1: 'Level01',
  LEVEL2: 'Level02',
  LEVEL3: 'Level03',
  OrganizationID: 'OrganizationID',
  BusinessAreaID: 'BusinessAreaID',
  SubBusinessAreaID: 'SubBusinessAreaID',
}
const OrganizationLevelSP = {
  LEVEL1: 'Level1',
  LEVEL2: 'Level2',
  LEVEL3: 'Level3',
}

const LocationLevel = {
  Location1: 'Location(level 1)',
  Location2: 'Location(level 2)',
  Location3: 'Location(level 3)',
  Location1Id: 'Location1Id',
  Location2Id: 'Location2Id',
  Location3Id: 'Location3Id',
}

const LocationFieldName = {
  Location1: 'Location1',
  Location2: 'Location2',
  Location3: 'Location3',
}

const ClientLabelDefaultObj = {
  location1: 'Location1',
  location2: 'Location2',
  location3: 'Location3',
  level01: 'Level01',
  level02: 'Level02',
  level03: 'Level03',
  level04: 'Level04',
  processLevel1: 'Business Process Level 1',
  processLevel2: 'Business Process Level 2',
  processLevel3: 'Business Process Level 3',
}

const CONTAINER_NAMES = {
  New: 'bulkupload-new',
  Completed: 'bulkupload-completed',
  Error: 'bulkupload-error',
  Template: 'download-template',
  ReleaseNotes: 'release-notes',
}

const LABELFIELDMAP = [
  { field: 'Location3', labelName: 'Locations Level 3' },
  { field: 'Location2', labelName: 'Locations Level 2' },
  { field: 'ProcessLevel1', labelName: 'Business Process Level 1' },
  { field: 'ProcessLevel3', labelName: 'Business Process Level 3' },
  { field: 'Level04', labelName: 'Level 4' },
  { field: 'Level03', labelName: 'Level 3' },
  { field: 'Level02', labelName: ' Level 2' },
  { field: 'Level01', labelName: ' Level 1' },
  { field: 'ProcessLevel2', labelName: 'Business Process Level 2' },
  { field: 'Location1', labelName: 'Locations Level 1' },
]

const OptionsEnum = {
  UserStatus: {
    Activate: 'Active',
    Deactivate: 'Deactive',
  },
  Access: {
    Create: 'Create',
    View: 'View',
  },
  Role: {
    'Enterprise Editor': 'Enterprise Editor',
    'Enterprise Viewer': 'Enterprise Viewer',
    Developer: 'Developer',
    'Program Viewer': 'Program Viewer',
    'Project Viewer': 'Project Viewer',
    'Program Editor': 'Program Editor',
    'Project Editor': 'Project Editor',
    'Organization Viewer': 'Organization Viewer',
    'Organization Editor': 'Organization Editor',
  },
  status: {
    Draft: 'Draft',
    InProgress: 'InProgress',
    Completed: 'Completed',
    Failed: 'Failed',
    Seen: 'Seen',
  },
  topic: {
    LANGUAGE: 'LANGUAGE',
    BUSINESSPROCESSHIERARCHY: 'BUSINESSPROCESSHIERARCHY',
    ORGANIZATION: 'ORGANIZATION',
    USER: 'USER',
    LOCATION: 'LOCATION',
    CLIENTCONSENT: 'CLIENTCONSENT',
    TGPS: 'TGPS',
  },
  selectedTopic: {
    CHANGEIMPACT: 'CHANGEIMPACT',
    STAKEHOLDER: 'STAKEHOLDER',
    COMMUNICATION: 'COMMUNICATION',
  }
}

const MetaDataType = {
  CHANGEIMPACT: 'changeimpact',
  STAKEHOLDER: 'stakeholder',
  COMMUNICATION: 'communication',
  COMMUNICATIONDETAILS: 'communicationdetails',
}

const ERROR_MESSAGE = {
  MUST_BE_VALID: 'must be',
  NOT_ALLOWED: 'not allowed',
  NOT_ALLOWED_EMPTY: 'not allowed to be empty',
  IS_REQUIRED: 'is required',
  INVERTED_PATTERN: 'matches the inverted pattern',
  NOT_VALID: 'not valid',
  CANNOT_BE: 'cannot be before',
  MATCH_FAILS: 'fails to match the required pattern',
  MUST_MATCH_PATTERN: 'pattern',
  RESTRICTED_PATTERN: 'security risk',
  NOT_ALLOWED_PATTERN: 'Your input includes characters or combinations that aren’t allowed. Please use regular text and standard punctuation, then try again.',
  MANDATORY_FIELD_ERROR: 'One or More mandatory field is empty or invalid'
}

const FileTypeEnum = {
  Language: 'LANGUAGE',
  ChangeImpact: 'CHANGEIMPACT',
  Stakeholder: 'STAKEHOLDER',
  Communication: 'COMMUNICATION',
  BusinessProcessHierarchy: 'BUSINESSPROCESSHIERARCHY',
  Organization: 'ORGANIZATION',
  User: 'USER',
  Location: 'LOCATION',
  ClientConsent: 'CLIENTCONSENT',
  TGPS: 'TGPS',
}

const CLIENT_LABEL = {
  Level01: 'level01',
  Level02: 'level02',
  Level03: 'level03',
}

const ORG_LABEL = {
  Level01: 'Level01',
  Level02: 'Level02',
  Level03: 'Level03',
}

const TEMPLATE_QUERY_TYPE = {
  RAW: 'raw',
  EXCEL: 'excel',
}

const HEADER_LABEL = {
  Level01: 'Level 1',
  Level02: 'Level 2',
  Level03: 'Level 3',
}

const levels = {
  PROGRAM: 'PROGRAM',
  PROJECT: 'PROJECT',
}

const ProgramType = {
  SAP: 'Platform Based Implementation - SAP',
  WORKDAY: 'Platform Based Implementation - Workday',
  ORACLE: 'Platform Based Implementation - Oracle',
  SALESFORCE: 'Platform Based Implementation - Salesforce',
  MICROSOFT: 'Platform Based Implementation - Microsoft',
  ADOBE: 'Platform Based Implementation - Adobe',
  OTHERS: 'Platform Based Implementation - Others',
  MERGERACQUISITION: 'Merger & Acquisition',
  MANAGEDSERVICES: 'Managed Services Setup',
  BUSINESSTRANSFORMATION: 'Business Transformation',
  TALENTTRANSFORMATION: 'Talent Transformation',
  ERPIMPLEMENTATION: 'ERP Implementation',
  CLOUDMIGRATION: 'Cloud Migration',
  ESGTRANSFORMATION: 'ESG Transformation',
  OTHER: 'Other',
}

const ProgramErrorCode = {
  DUPLICATE_TITLE: 1,
  DUPLICATE_PHASE: 2,
  DUPLICATE_MILESTONE: 3,
}

const ProjectErrorCode = {
  DUPLICATE_TITLE: 1,
  DUPLICATE_PHASE: 2,
  DUPLICATE_MILESTONE: 3,
  DUPLICATE_WORKSTREAM: 4,
}

const ClientConsentFields = {
  clientId: 'Client Id',
  clientName: 'Client Name',
  industry: 'Industry',
  dataConsent: 'Data Consent (Y/N)',
  dateConsentGiven: 'Date consent given',
  timeConsentGiven: 'Time consent given',
  dateConsentValidUntil: 'Date consent valid until',
  timeConsentValidUntil: 'Time consent valid until',
  nameOfIndividualProvidingConsent: 'Name of individual providing consent',
  dataSource: 'Data source',
  inputMadeBy: 'Input made by',
  comment: 'Comments',
  errorDescription: 'Error Description',
}
const maxSizeInBytes = 10 * 1024 * 1024
const fileMaxSizeInBytes = config.FILE_SIZE

const CLIENT_LABEL_ORG = {
  Level01: 'Level01',
  Level02: 'Level02',
  Level03: 'Level03',
}

const dataError = 'Error Description'

const joiErrMsg = {
  requiredField: ' is required.',
  programRequired: 'ProgramId is required.',
  clientIdRequired: 'ClientId is required.',
  exceed100Char: ' cannot exceed 100 characters.',
  exceed150Char: ' cannot exceed 150 characters.',
  exceed200Char: ' cannot exceed 200 characters.',
  exceed255Char: ' cannot exceed 255 characters.',
  exceed256Char: ' cannot exceed 256 characters.',
  exceed240Char: ' cannot exceed 240 characters.',
  exceed2000Char: ' cannot exceed 2000 characters.',
  mandatoryField: ' cannot be empty/null.',
  duplicateValue: ' contains a duplicate value.',
  dropdownRequired: 'Please select a value from the dropdown of ',
  invalidUId: ' must be a valid guid.',
  status: 'Status must be either Draft or null.',
  statusSoftDelete: 'Status must be Active.',
  dateFormat: ' format must be valid.',
  validDate: " must be valid date",
  mandatoryFieldForUpload: ' cannot be empty.',
  requestBody: 'Request body',
  AccessField: 'It is the Auto-populated field only create and view is allowed',
  InvalidAlphaNumericInputMessage:
    'Invalid input. Only letters and punctuation are allowed.',
  InvalidSpacesAlphaNumericInputMessage:
    'Invalid input. Only letters, whitespace characters, and punctuation are allowed.',
  alreadyExists: ' already exists',
  PipeCharacter: "The use of character '|' is not allowed in this field.",
  dropdown: 'Please select a value from the dropdown of ',
  empty: ' cannot be empty/null',
  mustBeString: ' must be a string',
  mustBeCsv: ' must be a CSV',
  validGuid: ' is not valid or does not exist',
}
const invalidInputJoiValidation = {
  notValidValue: ' is not valid or does not exist.',
  alreadyExists: ' already exists.',
  restrictedCharacter: ' contains restricted characters (e.g., "|") or combinations that may cause data processing errors or security risks.',
  invalidCharacterInDropdown: ' contains restricted characters (e.g., "|") or combinations that may cause data processing errors or security risks. Select options from the list.',
  valueShouldBeList: 'should be provided as a list.',
  invalidDateFormat: ' Dates must be in the MM/DD/YYYY format (U.S. English).',
  invalidDateRange: 'Invalid date range. Start Date must be before End Date.',
  EndDateCheck: 'Invalid date range. End Date must be equal to or later than Start Date.',
  numberLimit: ' must be a number between 0 and 100.',
  unique: ' values must be unique for this group.',
  uniqueName: ' name must be unique.',
  spErrorMessage: ' is invalid. Select options from the list.',
  AccessField: 'It is the Auto-populated field only create and view is allowed',
}
const missingValueJoiValidation = {
  requireField: ' is a required field and cannot be empty.',
  dropDownRequiredField: ' is a required field and cannot be empty. Select an option from the dropdown.',
  dropDownListRequiredField: ' is a required field and cannot be empty. Select options from the list.',
};
 
const exceedCharacters = {
  limit100Char: ' cannot exceed 100 characters.',
  limit200Char: ' cannot exceed 200 characters.',
  limitTotal255Char: ' cannot exceed total of 255 characters.',
  limit240Char: ' cannot exceed 240 characters.',
  limit2000Char: ' cannot exceed 2000 characters.',
  limit3Numbers: ' cannot exceed 3 numbers.',
  limit4800Char: ' cannot exceed total of 4800 characters.',
  limit150Char: ' cannot exceed 150 characters.',
};

const TransactionType = {
  Upload: 'Upload',
  Download: 'Download',
}

const BulkHistoryType = {
  Language: 'Language',
  ChangeImpact: 'ChangeImpact',
  Stakeholder: 'Stakeholder',
  Communication: 'Communication',
  BusinessProcessHierarchy: 'BusinessProcessHierarchy',
  Organization: 'Organization',
  User: 'User',
  Location: 'Location',
  ClientConsent: 'ClientConsent',
  TGPS: 'TGPS',
}

const BusinessProcessHierarchy_ColumnID_CSV = {
  Level1: 'Business Process Level 1 ID',
  Level2: 'Business Process Level 2 ID',
  Level3: 'Business Process Level 3 ID',
}

const BusinessProcessHierarchy_ColumnID_API = {
  Level1: 'BusinessProcessLevel1ID',
  Level2: 'BusinessProcessLevel2ID',
  Level3: 'BusinessProcessLevel3ID',
}

const estimateMultiFactor = {
  '[1-10]': 1,
  '[11-50]': 2,
  '[51-100]': 3,
  '[101-500]': 4,
  '[501-2000]': 5,
  '[2001-5000]': 6,
  '5001+': 7,
  TBD: 4,
}

const estimateMultiFactor1 = {
  '1-10': 1,
  '11-50': 2,
  '51-100': 3,
  '101-500': 4,
  '501-2000': 5,
  '2001-5000': 6,
  '5001+': 7,
  TBD: 4,
}

const empSizeRange = [
  { min: 1, max: 10, label: '[1-10]' },
  { min: 11, max: 50, label: '[11-50]' },
  { min: 51, max: 100, label: '[51-100]' },
  { min: 101, max: 500, label: '[101-500]' },
  { min: 501, max: 2000, label: '[501-2000]' },
  { min: 2001, max: 5000, label: '[2001-5000]' },
  { min: 5001, max: Infinity, label: '5001+' },
]

const empSizeRange1 = [
  { min: 1, max: 10, label: '1-10' },
  { min: 11, max: 50, label: '11-50' },
  { min: 51, max: 100, label: '51-100' },
  { min: 101, max: 500, label: '101-500' },
  { min: 501, max: 2000, label: '501-2000' },
  { min: 2001, max: 5000, label: '2001-5000' },
  { min: 5001, max: Infinity, label: '5001+' },
]

const OrganizationHeader = {
  LEVEL1: 'Level 1',
  LEVEL2: 'Level 2',
  LEVEL3: 'Level 3',
  OrganizationID: 'OrganizationID',
  BusinessAreaID: 'BusinessAreaID',
  SubBusinessAreaID: 'SubBusinessAreaID',
}
const CLIENT_NAME_QUERY = 'select name from client where clientuid=:clientId and rowstatusuid=:rowStatusId'

const shgWidgetCategory = {
  MostImpacted: 'mostImpacted',
  NeedsAttention: 'needsAttention',
}

const invalidFormatValidation = {
  invalidDateFormat:'Dates must be in the MM/DD/YYYY format (U.S. English).',
  invalidDateRange: 'Invalid date range. Start Date must be before End Date.',
  EndDateCheck: 'Invalid date range. End Date must be equal to or later than Start Date.',
  alphanumericCharacter:' should must include a mix of letters, numbers, symbols, or spaces and cannot be limited to only numbers or boolean values.',
  invalidEmail: 'Email ID is not in valid format i.e. <abc@xyz.com> '
 
}
 
const validationErrorTypebox = ["invalidInputJoiValidation","missingValueJoiValidation", "exceedCharacters","invalidFormatValidation"]
 
const validationErrorComment = {
  invalidInputJoiValidation: ' contain invalid values',
  missingValueJoiValidation: ' contain missing values',
  exceedCharacters: ' contain data that exceed the character limit',
  invalidFormatValidation: ' contain data in an incorrect format'
};

const filterParams = {
  workstreams: false,
  location1: false,
  languages: false,
  level01: false,
  personas: false,
  projectDependencies: false,
  channels: false,
  changeImpacts: false,
  contentTypes: false,
  businessProcessHierarchy1: false,
  level01ByClient: false,
  level04Mapping: false,
};

const filters = [
  'workstreams',
  'location1',
  'languages',
  'level01',
  'personas',
  'projectDependencies',
  'channels',
  'changeImpacts',
  'contentTypes',
  'businessProcessHierarchy1',
  'level01ByClient',
  'level04Mapping'
];

module.exports = {
  validationErrorTypebox,
  validationErrorComment,
  shgWidgetCategory,
  CLIENT_NAME_QUERY,
  dataError,
  ERROR_MESSAGE,
  LABELFIELDMAP,
  ClientLabelDefaultObj,
  Roles,
  Organization,
  DB_CONFIG,
  Project,
  Client,
  CLIENT_LABEL,
  Program,
  program,
  Ids_Level_Enterprise: 'ENTERPRISE',
  Ids_Level_Program: 'PROGRAM',
  Ids_Level_Project: 'PROJECT',
  Perception_Of_Change_Neutral: 'Neutral',
  Perception_Of_Change_Positive: 'Positive',
  Perception_Of_Change_Negative: 'Negative',
  Perception_Of_Change_TBD: 'TBD',
  No_Records: 'No records available!!',
  No_Client: 'No Client data is available!!',
  Imapct_Category_NoImpact: 'NoImpact',
  Imapct_Category_VeryLow: 'VeryLow',
  Imapct_Category_Low: 'Low',
  Imapct_Category_Medium: 'Medium',
  Imapct_Category_High: 'High',
  Imapct_Category_VeryHigh: 'VeryHigh',
  TotalCI_Count: 'TotalCI_count',
  People_Avg: 'peopleAvg',
  Process_Avg: 'processAvg',
  Tech_Avg: 'techAvg',
  ChangeImpactsTable,
  IMPACT_CATEGORY,
  getScoreValue,
  stakeholder,
  changeImpactLevel: 'changeImpactLevel',
  categoryWiseChangeImpactsCound: 'categoryWiseChangeImpactsCound',
  averageCategoryScore: 'averageCategoryScore',
  stakeholderID: 'stakeholderID',
  change_impact_stakeholder_id:
    'StakeholderGroupNews.ChangeImpactsStakeholderMap.StakeholderID',
  change_impact_stakeholder_perception_of_change:
    'StakeholderGroupNews.ChangeImpactsStakeholderMap.PerceptionOfChange',
  stakeholder_group_name: 'StakeholderGroupNews.StakeholderGroupName',
  stakeholder_influence_level: 'StakeholderGroupNews.InfluenceLevel',
  programId: 'project.program_id',
  score: 'change_impact.score',
  month: 'change_impact.month',
  roles,
  rowStatus,
  riskScoreProjectDependency,
  riskScoreChangeImpactRisk,
  riskScoreUnmitigatedChangeImpact,
  riskScorePerceptionOfChange,
  programProjectPhaseStatus,
  pageType,
  MOST: 'MOST',
  LEAST: 'LEAST',
  CalculatedImpact: 'calculatedimpact',
  MostImpactedCI: 'maxImpactedCI',
  MostImpactedCIName: 'maxImpactedCIName',
  TBD: 'TBD',
  HIGHEST_RANGE: '5001+',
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
  FIVETHOUSANDONE: 5001,
  PERCEPTION_NEUTRAL: 1,
  PERCEPTION_NEGATIVE: 2,
  PERCEPTION_POSITIVE: 3,
  TEMPLATE_QUERY_TYPE,
  errorMsg,
  GuidPattern: /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
  PROCESS_LEVEL,
  CONTAINER_NAMES,
  FileType: 'csv',
  BPHTemplateName: 'Business Process Hierarchy- Bulkupload.xlsm',
  PROCESS_LEVEL_SP,
  TemplateName: 'Organizations_Business Areas-Bulkupload.xlsm',
  UserTemplateName: 'Users-Bulkupload.xlsm',
  ClientConsentTemplate: 'Client Consent Template.xlsm',
  LanguageTemplateName: 'Languages-Bulkupload.xlsm',
  LanguageTemplateNameDownload: 'Languages',
  TGPSTemplateName: 'TGPS Template.xlsm',
  DataConsentTemplateName: 'Client Consent Template.xlsm',
  ReleaseNotesFile: 'Reinvention_Navigator_Release_Notes_v',
  LocationsTemplateName: 'Locations-Bulkupload.xlsm',
  LocationsTemplateNameDownload: 'Locations',
  OrgDownloadTemplateName: 'OrganizationsBusinessAreas.xlsm',
  OrgDownloadTemplateNameDownload: 'Organizations',
  UserInfoTemplateDownload: 'Userinfo',
  OrganizationLevel,
  OrganizationLevelSP,
  ActiveStatusUId: '00100000-0000-0000-0000-000000000000',
  INVALIDDATAPROVIDED: 'Invalid data provided',
  ROWSTATUSUIDACTIVE: '00100000-0000-0000-0000-000000000000',
  OptionsEnum,
  FileTypeEnum,
  MetaDataType,
  KEY_Level02: 'level2',
  ISS_CLIENT: 'client',
  ClientCreationMessage: 'Client Created',
  DateFormat: 'MM/DD/YYYY',
  LocationLevel,
  HEADER_LABEL,
  levels,
  LocationFieldName,
  ProgramType,
  DISALLOWED_CHARS: [
    '>',
    '<',
    '#',
    '&',
    '%',
    '</',
    '/>',
    '`',
    '[',
    ']',
    '\\',
    '=',
    '*',
  ],
  Pipecharactervalue: /^[^|]*$/,
  RowStatusId: '00100000-0000-0000-0000-000000000000',
  ProgramErrorCode,
  ProjectErrorCode,
  ClientConsentFields,
  InvalidFile: 'Invalid file format',
  maxSizeInBytes,
  CLIENT_LABEL_ORG,
  ERR_DESC: 'Error Description',
  idNotExisit: 'Id does not exist in DB',
  clientIdNotExist: 'ClientUId does not exist',
  joiErrMsg,
  ALPHA_NUMERIC_PATTERN: /^[\w\p{P}\p{L}\p{Sc}\p{Sm}\^` ]*$/u,
  MULTILINE_ALPHA_NUMERIC_PATERN: /^[\s\w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  NO_PIPE_PATTERN: /^[^|]*$/,
  OnlyOnePipeAllowed: /^(?!\|)(?!.*\|\|)(?!.*\|$).*$/,
  Char240: 240,
  Char2000: 2000,
  ORG_LABEL,
  TransactionType,
  BulkHistoryType,
  BusinessProcessHierarchy_ColumnID_CSV,
  BusinessProcessHierarchy_ColumnID_API,
  estimateMultiFactor,
  estimateMultiFactor1,
  empSizeRange,
  empSizeRange1,
  OrganizationHeader,
  UTC_DATE_FORMAT,
  invalidDate: 'any.invalidDate',
  invalidInputJoiValidation,
  missingValueJoiValidation,
  exceedCharacters,
  invalidFormatValidation,
  fileMaxSizeInBytes,
  filterParams,
  filters
}