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

const LOCAL_DB_CONFIG = {
  DB_USERNAME: process.env.DB_USERNAME ?? '',
  DB_PASSWORD: process.env.DB_PASSWORD ?? '',
  DB_DIALECT: process.env.DIALECT ?? '',
  DB_DIALECTMODULEPATH: process.env.DIALECTMODULEPATH ?? '',
  DB_DRIVER: process.env.DRIVER ?? '',
  DB_CONNECTIONSTRING: process.env.CONNECTIONSTRING ?? '',
}

const validatePattern = {
  guidPattern: /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
}

const StakeholderGroup = {
  STAKEHOLDER_GROUP_ID: 'StakeholderGroupID',
  STAKEHOLDER_GROUP: 'StakeholderGroup',
  STAKEHOLDER_GROUP_FIELD: 'Level04',
  Stakeholder_ID: 'Stakeholder ID',
  Action_Type:'Action Type'
}

const stakeholder = {
  level04UId: 'Level04UId',
  name: 'Name',
  groupDesc: 'GroupDesc',
  motivationsDesc: 'MotivationsDesc',
  concernsDesc: 'ConcernsDesc',
  estNumOfEmp: 'Estimatenumberofemployees',
  location: 'Geography',
  tgpsLink: 'TGPSLink',
  tgpsMapZone: 'TGPSMapZone',
  influenceLevel: 'InfluenceLevel',
  involvement: 'Involvement',
  subBusinessAreaId: 'SubBusinessAreaId',
  modifiedBy: 'ModifiedBy',
  projectId: 'ProjectUId',
}

const IMPACT_CATEGORY = {
  Impact_Category_NoImpact: 'NoImpact',
  Impact_Category_VeryLow: 'VeryLow',
  Impact_Category_Low: 'Low',
  Impact_Category_Medium: 'Medium',
  Impact_Category_High: 'High',
  Impact_Category_VeryHigh: 'VeryHigh',
}
const getScoreValue = {
  TBD: 0,
  Low: 1,
  Medium: 2,
  High: 3,
}

const PERSONA_INFLUENCE_VALUE = {
  LOW1: 1,
  LOW2: 1.67,
  MEDIUM1: 1.68,
  MEDIUM2: 2.33,
  HIGH1: 2.34,
  HIGH2: 3,
}

const PERSONA_IMPACT_VALUE = {
  NO_IMPACT: 0,
  LOW1: 0.01,
  LOW2: 2,
  MEDIUM1: 2.01,
  MEDIUM2: 3,
  HIGH1: 3.01,
  HIGH2: 5,
}

const tgpsMapZoneValues = {
  unsustainable: 'Unsustainable',
  highPerformance: 'High Performance',
  onTrack: 'On Track',
  offTrack: 'Off Track',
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
}

const OptionsEnum = {
  EstnoOfEmployee: {
    '[1-10]': '[1-10]',
    '[11-50]': '[11-50]',
    '[51-100]': '[51-100]',
    '[101-500]': '[101-500]',
    '[501-2000]': '[501-2000]',
    '[2001-5000]': '[2001-5000]',
    '5001+': '5001+',
    TBD: 'TBD',
  },
  Influence: {
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
  },
  Involvement: {
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
    TBD: 'TBD',
  },
  TGPSMapZone: {
    'On Track': 'On Track',
    'Off Track': 'Off Track',
    'High Performance': 'High Performance',
    Unsustanable: 'Unsustanable',
  },
  TgpsMapZoneValues: {
    Unsustainable: 2,
    'High Performance': 4,
    'On Track': 3,
    'Off Track': 1,
  },
  status:{
    Draft: 'Draft',
    InProgress: 'InProgress',
    Completed: 'Completed',
    Failed: 'Failed',
  },
  ActionType:{
    Add: 'Add',
    Edit: 'Edit',
    'No change': 'No change',
  }
}
const LOCATION_LEVEL = {
  Location1: 'Location1',
  Location2: 'Location2',
  Location3: 'Location3',
}
const LEVEL = {
  Level03: 'Level03',
}

const levels = {
  PROGRAM: 'PROGRAM',
  PROJECT: 'PROJECT',
}

const CONTAINER_NAMES = {
  New: 'bulkupload-new',
  Completed: 'bulkupload-completed',
  Error: 'bulkupload-error',
  Template: 'download-template',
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
  INTERNALERROR: 'Internal error occured',
  MUST_BE_VALID: 'must be',
  InvalidWithoutSpaceAlphaNumericInputMessage:
    ' contains restricted characters (e.g., "|") or combinations that may cause data processing errors or security risks.',
  InvalidAlphaNumericInputMessage:
    ' must include a mix of letters, numbers, symbols, or spaces and cannot be limited to only numbers or boolean values.',
    InvalidTopic: 'This file is for a different topic. Please upload the correct one.',
    InvalidProject: 'This file is for a different project. Please upload the correct one.',
    InvalidFileType: 'Invalid file type. Please upload a CSV file.',
    NoChangesDetected: 'No updates detected. Please use Action Type to indicate any edits or additions.',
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

const ERROR_MESSAGE = {
  INVALID: 'invalid',
  IS_REQUIRED: 'is required',
  MUST_BE_VALID: 'must be',
  MUST_MATCH_PATTERN: 'pattern',
  NOT_ALLOWED: 'not allowed',
}

const Locations = {
  Location1UId: 'Location1UId',
  Location2UId: 'Location2UId',
  Location3UId: 'Location3UId',
}

const TEMPLATE_QUERY_TYPE = {
  RAW: 'raw',
  EXCEL: 'excel',
}

const DELETE_STAKEHOLDER_TYPE = {
  VALIDATION: 'validation',
  DELETE: 'delete',
  REASSIGN: 'reassign',
}

const joiErrMsg = {
  requiredField: ' is a required field and cannot be empty.',
  requiredFieldDropdown: ' is a required field and cannot be empty. Select options from the list.',
  changeImpactReq: 'Change Impact is required',
  max200: ' cannot exceed 200 characters.',
  max240: ' cannot exceed 240 characters.',
  max50: ' cannot exceed 240 characters.',
  startDate: 'StartDate',
  max2000: ' cannot exceed 2000 characters.',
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
  validGuid: ' is not valid or does not exist',
  dropdown: 'Please select a value from the dropdown of ',
  mustBeString: ' must be a string',
  array: ' must be a array',
  null: ' cannot be null.',
  max50CR: ' cannot exceed 50 characters',
  object: ' must be a object. ',
  mustBeCsv: ' must be a CSV',
  mustBeXlsm: ' must be a XLSM',
  PipeCharacter: "The use of character '|' is not allowed in ",
  personaUnique: 'Persona values must be unique for this group.',
  personaMax: 'Persona cannot exceed total of 255 characters.',
  invalidInputDropdown: ' contains restricted characters (e.g., "|") or combinations that may cause data processing errors or security risks. Select an option from the dropdown.',
  unique: ' name must be unique.'
}

const fields = {
  motivationsDesc: 'Motivations or Value Drivers',
  motivationsDescWithSpace: 'Motivations or Value Drivers ',
  level04: 'Level 4 (Stakeholder Group)',
  level04WithSpace: 'Level 4 (Stakeholder Group) ',
  descriptionWithSpace: 'Description ',
  concernsDescWithSpace: 'Concerns or Barriers ',
  description: 'Description',
  concernsDesc: 'Concerns or Barriers',
  estOfEmp: 'Est # of Employees',
  involvement: 'Involvement',
  influence: 'Influence',
  errorDescription: 'Error Description',
  ShgLoc: 'Stakeholder Location',
  ActionType: 'Action Type',
  persona: 'Persona(s)'
}

const empSizeRange = [
  { min: 1, max: 10, label: '[1-10]' },
  { min: 11, max: 50, label: '[11-50]' },
  { min: 51, max: 100, label: '[51-100]' },
  { min: 101, max: 500, label: '[101-500]' },
  { min: 501, max: 2000, label: '[501-2000]' },
  { min: 2001, max: 5000, label: '[2001-5000]' },
  { min: 5001, max: Infinity, label: '5001+' }
]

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
const invalidInputJoiValidation = {
  notValidValue: ' is not valid or does not exist.',
  alreadyExists: ' already exists.',
  restrictedCharacter: ' contains restricted characters (e.g.<comma> "|") or combinations that may cause data processing errors or security risks.',
  invalidCharacterInDropdown: ' contains restricted characters (e.g.<comma> "|") or combinations that may cause data processing errors or security risks. Select options from the list.',
  valueShouldBeList: 'should be provided as a list.',
  numberLimit: ' must be a number between 0 and 100.',
  unique: ' values must be unique for this group.',
  uniqueName: ' name must be unique.',
  spErrorMessage: ' is invalid. Select options from the list.',
  invalidUID: 'invalidUUID',
  invalidActionType:' contains an invalid entry. Select an option from the dropdown.',
  alphanumericCharacter:' must include a mix of letters<comma> numbers<comma> symbols<comma> or spaces and cannot be limited to only numbers or boolean values.',
}
const invalidFormatValidation = {
  invalidDateFormat:'Dates must be in the MM/DD/YYYY format (U.S. English).',
  invalidDateRange: 'Invalid date range. Start Date must be before End Date.',
  EndDateCheck: 'Invalid date range. End Date must be equal to or later than Start Date.',
  alphanumericCharacter:' must include a mix of letters<comma> numbers<comma> symbols<comma> or spaces and cannot be limited to only numbers or boolean values.',
}

const missingValueJoiValidation = {
requireField: ' is a required field and cannot be empty.',
dropDownRequiredField: ' is a required field and cannot be empty. Select an option from the dropdown.',
dropDownListRequiredField: ' is a required field and cannot be empty. Select options from the list.',
invalidAdditionalLocationDetail: 'Additional location details are missing. Ensure stakeholder groups and locations are not empty.',
}

const exceedCharacters = {
  limit200Char: ' cannot exceed 200 characters.',
  limitTotal255Char: ' cannot exceed total of 255 characters.',
  limit240Char: ' cannot exceed 240 characters.',
  limit2000Char: ' cannot exceed 2000 characters.',
  limit3Numbers: ' cannot exceed 3 numbers.',
  limit4800Char : ' cannot exceed total of 4800 characters.'
}

const validationErrorTypebox = ["invalidInputJoiValidation","missingValueJoiValidation", "exceedCharacters"]
  
const validationErrorComment = {
  invalidInputJoiValidation: 'contain data that is either invalid or in an incorrect format',
  missingValueJoiValidation: 'contain missing values',
  exceedCharacters: 'contain data that exceeds the character limit'
};

const STAKEHOLDER_TEMPLATE_FIELD = {
  ACTION_TYPE: 'Action Type',
};

module.exports = {
  LOCAL_DB_CONFIG,
  Ids_Level_Enterprise: 'ENTERPRISE',
  Ids_Level_Program: 'PROGRAM',
  Ids_Level_Project: 'PROJECT',
  Perception_Of_Change_Neutral: 'Neutral',
  Perception_Of_Change_Positive: 'Positive',
  Perception_Of_Change_Negative: 'Negative',
  Perception_Of_Change_TBD: 'TBD',
  No_Records: 'No records available!!',
  Level04_Not_Exist: 'Level04UId does not exists!',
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
  PERSONA_INFLUENCE_VALUE,
  PERSONA_IMPACT_VALUE,
  estimateMap,
  validatePattern,
  TBD: 'TBD',
  DEFAULT_TBD_SIZE: '[101-500]',
  tgpsMapZoneValues,
  StakeholderGroup,
  OptionsEnum,
  LOCATION_LEVEL,
  LEVEL,
  levels,
  CONTAINER_NAMES,
  roles,
  errorMsg,
  FileType: 'csv',
  TemplateName: 'Stakeholder Group-BulkUpload.xlsm',
  TemplateNameDownload: 'StakeholderGroup.xlsm',
  BPH_LEVEL,
  CLIENT_LABEL,
  ActiveStatusUId: '00100000-0000-0000-0000-000000000000',
  InactiveStatusUId: '00200000-0000-0000-0000-000000000000',
  ISS_END_POINT: 'stakeholdergroup',
  ERROR_MESSAGE,
  DWH_VALUE1: 'client_credentials',
  DWH_VALUE2: 'all-apis',
  Level03UId: 'Level03UId',
  Locations,
  TEMPLATE_QUERY_TYPE,
  EST_NUM_EMPLOYEES: 'Est # of Employees',
  // MULTILINE_ALPHA_NUMERIC_PATTERN: /^[\s\w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  MULTILINE_ALPHA_NUMERIC_PATTERN:  /^(?!\d+$)[\s\w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  ALPHA_NUMERIC_PATTERN: /^(?!\d+$)[ \w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  NO_PIPE_PATTERN:/^[^|]*$/,
  OnlyOnePipeAllowed:/^(?!\|)(?!.*\|\|)(?!.*\|$).*$/,
  DELETE_STAKEHOLDER_TYPE,
  joiErrMsg,
  fields,
  TABLE_CACHE_TTL: 60 * 60 * 24 * 30, // 30 days,
  supportedMimeTypes,
  empSizeRange,
  HIGHEST_RANGE: "5001+",
  estimateMultiFactor,
  TemplateDelimeter: "|",
  invalidInputJoiValidation,
  missingValueJoiValidation,
  exceedCharacters,
  invalidFormatValidation,
  validationErrorTypebox,
  validationErrorComment,
  STAKEHOLDER_TEMPLATE_FIELD
}
