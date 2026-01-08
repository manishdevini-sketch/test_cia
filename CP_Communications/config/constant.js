const Constants = {
  FILE_TYPE: 'csv',
  DATE_FORMAT: 'MM-DD-YYYY',
  POSITIVE: 'Positive',
  NEGATIVE: 'Negative',
  NEUTRAL: 'Neutral',
  TBD: 'TBD',
};

const validatePattern = {
  guidPattern: /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
};

const getScoreValue = {
  'No Impact': 0,
  'Very Low': 1,
  Low: 2,
  Medium: 3,
  High: 4,
  'Very High': 5,
  TBD: 0,
};

const getInfluenceScoreValue = {
  Low: 1,
  Medium: 2,
  High: 3,
};

const BusinessProcessHierarchy = {
  BUSINESS_PROCESS_HIERARCHY_ID: 'BusinessProcessHierarchyID',
  BUSINESS_PROCESS_HIERARCHY_NAME: 'BusinessProcessHierarchyName',
};

const ChangeImpact = {
  CHANGE_IMPACT_ID: 'ChangeImpactID',
  PEOPLE: 'People',
  TECHNOLOGY: 'Technology',
  PROCESS: 'Process',
  START_DATE: 'StartDate',
  END_DATE: 'EndDate',
  PERCEPTION_OF_CHANGE: 'PerceptionOfChange',
  RISK_LEVEL: 'RiskLevel',
  RISK_LIKELIHOOD: 'RiskLikelihood',
  PROJECT_DEPENDENCIES: 'ProjectDependencies',
  PROJECT_ID: 'ProjectID',
  BUSINESS_PROCESS_HIERARCHY: 'BusinessProcessHierarchy',
  REASON_FOR_MODIFICATION: 'ReasonForModification',
  MODIFIED_BY: 'ModifiedBy',
  CREATED_BY: 'CreatedBy',
  LOCATIONS: 'Locations',
  TITLE: 'Title',
  CHANGE_SUMMARY: 'ChangeSummary',
  CURRENT_STATE: 'CurrentState',
  FUTURE_STATE: 'FutureState',
  ADDITIONAL_LOCATIONS: 'AdditionalLocations',
};

const Communication = {
  COMMUNICATION_ID: 'CommunicationID',
  LOCATION_ID: 'LocationID',
  change_impact_ids: 'ChangeImpactIds',
  SENDER: 'Sender',
  LEGAL_CONTACT: 'LegalContact',
  INTERNAL_OR_EXTERNAL: 'InternalOrExternal',
  LANGUAGE_IDS: 'LanguageIds',
  CONTENT_SOURCES: 'ContentSources',
  ENGAGEMENT_LEVEL: 'EngagementLevel',
  PROJECT_ID: 'ProjectId',
  DESCOPED: 'Descoped',
  COMPLETED: 'Completed',
  ALL_QUARTER: 'all quarters',
  CUSTOM_ERROR_NOT_EXIST_DB: 'Id does not exit in DB',
};

const Project = {
  PROJECT_NAME: 'ProjectName',
  PROJECT_ID: 'ProjectID',
  PROGRAM_ID: 'ProgramId',
};

const Channel = {
  CHANNEL_ID: 'ChannelID',
  CHANNEL_NAME: 'ChannelName',
};

const ContentType = {
  CONTENT_TYPE_ID: 'ContentTypeID',
  CONTENT_TYPE_DESC: 'ContentTypeDesc',
};

const WorkLocation = {
  WORK_LOCATION_ID: 'WorkLocationId',
  WORK_LOCATION_DESC: 'WorkLocationDesc',
};

const StakeholderGroup = {
  STAKEHOLDER_ID: 'StakeholderID',
  STAKEHOLDER_GROUP_NAME: 'StakeholderGroupName',
  GROUP_DESC: 'GroupDesc',
  MOTIVATIONS_DESC: 'MotivationsDesc',
  CONCERNS_DESC: 'ConcernsDesc',
  ESTIMATE_NUMBER_OF_EMPLOYEES: 'EstimateNumberOfEmployees',
  GEOGRAPHY: 'Geography',
  STAKEHOLDER_GROUP_ID: 'StakeholderGroupID',
  STAKEHOLDER_GROUP: 'StakeholderGroup',
  STAKEHOLDER_GROUP_FIELD: 'Level04',
  LEVEL1: 'Level01',
  LEVEL2: 'Level02',
  LEVEL3: 'Level03',
};

const WorkLocationCity = {
  CITY_ID: 'CityID',
  CITY_NAME: 'CityName',
};

const Organization = {
  ORGANIZATION_NAME: 'OrganizationName',
  ORGANIZATION_ID: 'OID',
};

const BusinessArea = {
  BUSINESS_AREA: 'BusinessArea',
  BUSINESS_AREA_ID: 'BusinessAreaId',
};

const SubBusinessArea = {
  SUB_BUSINESS_AREA: 'SubBusinessArea',
  SUB_BUSINESS_AREA_ID: 'SubBusinessAreaId',
};

const ProcessFlow = {
  PROCESS_FLOW_ID: 'ProcessFlowID',
  PROCESS_FLOW_NAME: 'ProcessFlowName',
};

const WorkStream = {
  WORK_STREAM_ID: 'WorkStreamID',
  WORK_STREAM_NAME: 'WorkstreamName',
};

const Program = {
  PROGRAM_ID: 'ProgramId',
  PROGRAM_NAME: 'ProgramName',
};
const Enterprise = {
  ENTERPRISE_ID: 'EnterpriseId',
  ENTERPRISE_NAME: 'EnterpriseName',
};

const errorMsg = {
  MSG500: 'An error occurred',
  FORMAT: 'Invalid file Format',
  SIZE: 'Invalid file size',
  INVALID: 'Invalid data provided',
  NOTFOUND: 'Data not found',
  FORBIDDEN: 'Forbidden',
  UNKNOWN: 'Unknown data provided',
  FILENOTFOUND: 'File not found',
  UNAUTHORIZED: 'Unauthorized. Access token is missing or invalid.',
  InvalidAlphaNumericInputMessage:
    'Invalid input. Only letters and punctuation are allowed.',
  InvalidSpacesAlphaNumericInputMessage:
    'Invalid input. Only letters, whitespace characters, and punctuation are allowed.',
  PipeCharacter: "The use of character '|' is not allowed in ",
  FileExceed: 'File size exceeds 10 MB',
  invalidsemicolon : "Invalid input. ';' not allowed at the start or end.",
  InvalidTopic: 'This file is for a different topic. Please upload the correct one.',
  InvalidProject: 'This file is for a different project. Please upload the correct one.',
  InvalidFileType: 'Invalid file type. Please upload a CSV file.',
  NoChangesDetected: 'No updates detected. Please use Action Type to indicate any edits or additions.',
};

const CONTAINER_NAMES = {
  New: 'bulkupload-new',
  Completed: 'bulkupload-completed',
  Error: 'bulkupload-error',
  Template: 'download-template',
};

const LOCATION_LEVEL = {
  Location1: 'Location1',
  Location2: 'Location2',
  Location3: 'Location3',
};

const roles = {
  SUPER_ADMIN: 1,
  CLIENT_ADMIN: 2,
  CLIENT_EDITOR: 3,
  CLIENT_VIEWER: 4,
  PROGRAM_EDITOR: 5,
  PROGRAM_VIEWER: 6,
};

const supportedMimeTypes = ['text/csv'];

const OptionsEnum = {
  ContentEventTypes: {
    Audio: 'Audio',
    Video: 'Video',
    Presentation: 'Presentation',
    Article: 'Article',
    Announcement: 'Announcement',
    FAQsJobAid: 'FAQs / Job Aid',
    Newsletter: 'Newsletter',
    '1:1Meeting': '1:1 Meeting',
    SmallGroupMeeting: 'Small Group Meeting',
    Townhall: 'Townhall',
    Other: 'Other',
  },
  EngagementLevels: {
    Low: 'Low',
    Medium: 'Medium',
    High: 'High',
    VeryHigh: 'Very High',
  },
  ProjectStatus: {
    NotStarted: 'Not Started',
    InProgress: 'In Progress',
    UnderReview: 'Under Review',
    SentForApproval: 'Sent for Approval',
    Completed: 'Completed',
    Descoped: 'Descoped',
  },
  ChannelMedium: {
    Email: 'Email',
    SiteUploadPosting: 'Site Upload / Posting',
    InPersonEvent: 'In-person Event',
    VirtualEvent: 'Virtual Event',
  },
  YesNo: {
    Yes: true,
    No: false,
  },
  InternalExternal: {
    Internal: 'Internal',
    External: 'External',
    Both: 'Both',
  },
  status:{
    Draft: 'Draft',
    Processing: 'Processing',
    Completed: 'Completed',
    Failed: 'Failed',
  },
  actionType:{
    Add: 'Add',
    Delete: 'Delete',
    Edit: 'Edit',
    NoChange: 'No change',
  }
};

const UIDVALUES_MASTERLIST = {
  Channel: '463C77D3-53A5-4D84-9404-0FF326FCAE77',
  ContentType: '7033EF31-2AF2-44A4-AFBF-980469EE6D1F',
};

const Quarters = {
  'all quarters': '1,2,3,4',
};

const AllowedIndQuarters = {
  one: '1',
  two: '2',
  three: '3',
  four: '4',
  allquarters: 'all quarters',
};

const level = {
  PROGRAM: 'PROGRAM',
  PROJECT: 'PROJECT',
};

const RibbonLevel = {
  Low: 'Low',
  VeryLow: 'Very Low',
  Medium: 'Medium',
  High: 'High',
  VeryHigh: 'Very High',
  Positive: 'Positive',
  Negative: 'Negative',
  Neutral: 'Neutral',
};

const TEMPLATE_QUERY_TYPE = {
  RAW: 'raw',
  EXCEL: 'excel',
};

const ERROR_MESSAGE = {
  IS_REQUIRED: 'is required',
  MUST_BE_VALID: 'must be',
  MUST_MATCH_PATTERN: 'pattern',
  NOT_ALLOWED: 'not allowed',
}

const DATE_FORMAT = {
  YYYY_MM_DD: 'YYYY-MM-DD',
  ISO_FORMAT: 'YYYY-MM-DDTHH:mm:ss.sssZ',
};

const COMMUNICATION_TEMPLATE_ERROR = {
  Title_StartDate_Not_Unique:
    'Title and Start Date should accept unique values only.',
};

const COMMUNICATION_TEMPLATE_FIELD = {
  UNIQUE_ID: 'ID',
  DESCRIPTION: 'Description',
  STATUS: 'Status',
  CHANNEL_MEDIUM: 'Channel / Medium',
  CONTENT_EVENT_TYPES: 'Content / Event Types',
  ACTION_TYPE: 'Action Type',
  COMMS_ID: 'Communications ID',
  START_DATE: 'Start Date',
  END_DATE: 'End Date',
  PRIORITY: 'Priority',
  SENDER_ORGANIZER: 'Sender / Organizer',
  PERSONA: 'Persona',
  WORKSTREAMS: 'Workstreams',
  CHANGE_IMPACTS: 'Change Impacts',
  FREQUENCY: 'Frequency',
  OWNER: 'Owner',
  APPROVER: 'Approver',
  INTERNAL_EXTERNAL: 'Internal or External',
  LANGUAGES: 'Languages',
  CONTENT_SOURCES: 'Content Sources',
  ENGAGEMENT_LEVEL: 'Engagement Level',
  LEGAL_CONTACT: 'Requires Legal Point of Contact',
  TITLE: 'Title',
  ERROR_DESCRIPTION: 'Error Description',
};

const joiErrMsg = {
  nullEmpty: ' cannot be empty/null',
  requiredField: ' is a required field and cannot be empty.',
  empty: ' cannot be empty',
  null: ' cannot be null',
  validGuid: ' is not valid or does not exist.',
  array: ' must be a array',
  object: ' must be a object',
  string: ' must be a string',
  guid: ' must be a valid guid',
  number: ' must be a number',
  max240: ' cannot exceed 240 characters',
  max255: ' cannot exceed 255 characters',
  max2000: ' cannot exceed 2000 characters',
  max4800: ' cannot exceed 4800 characters',
  max20Approvers: 'A maximum of 20 approvers can be added for a communication.',
  max20Owners: 'A maximum of 20 owners can be added for a communication.',
  maxValue: ' Maximum value allowed for ',
  minValue: ' Minimum value allowed for ',
  dropdown: ' Please select a value from the dropdown of ',
  validDate: ' must be a valid date',
  endDateGreaterThanStartDate:'End Date must be greater than or equal to start date',
  startDateGreaterThanEndDate : 'Start Date should not be greater than End Date',
  frequecyMandateEnddateSelected : "End Date is required when Frequency is selected",
  maxCharacters : 'Max characters allowed per',
  exists: ' already exists.',
  alphaNumeric: ' must include a mix of letters, numbers, symbols, or spaces and cannot be limited to only numbers or boolean values.',
  restrictedCharacter: ' contains restricted characters (e.g. "|") or combinations that may cause data processing errors or security risks.'
};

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
  spErrorMessage2: ' This file is for a different project. Please upload the correct one',
  alphanumericCharacter:' must include a mix of letters<comma> numbers<comma> symbols<comma> or spaces and cannot be limited to only numbers or boolean values'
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

const defaultTableColumns = [
    { name: 'title' },
    { name: 'communicationStatus' },
    { name: 'channelMedium' },
    { name: 'priority' },
    { name: 'contentEventType' },
    { name: 'owner' },
    { name: 'projectName' },
    { name: 'stakeholderGroups' },
    { name: 'date' }
];

const allTableColumnList = [
  'title',
  //'description',
  'status',
  'channel',
  'priority',
  'approver',
  'sender',
  'content',
  'owner',
  'projectname',
  'projectuid',
  'startDate',
  'endDate',
  'frequency',
  'internalOrExternal',
  'legalContact',
  'engagementLevel',
  'workstreams',
  'languages',
  'ChangeImpactCount',
  'level01',
  'level02',
  'level03',
  'level04',
  'location1',
  'location2',
  'location3',
  'personas',
  'contentSources'
];

const columnMapping = {
  channel: 'channelMedium',  
  level01: 'level01Ids',  
  level02: 'level02Ids', 
  level03: 'level03Ids',   
  location1: 'locations',  
  location2: 'location2Ids',  
  location3: 'location3Ids',
  level04: 'stakeholderGroups',
  title: 'title',
  //description: 'description',
  status: 'communicationStatus',
  priority: 'priority',
  content: 'contentEventType',
  owner: 'owner',
  startDate: 'date',
  endDate: 'endDate',
  frequency: 'frequency',
  projectuid: 'projectuid',
  projectname: 'projectName',
  internalOrExternal: 'internalExternal',
  legalContact: 'legalPOC',
  engagementLevel: 'engagement',
  workstreams: 'workstreams',
  languages: 'languages',
  ChangeImpactCount: 'changeImpacts',
  contentSources: 'contentSources',
  personas: 'persona',  
  approver: 'approver',
  sender: 'senderOrganizer'
};


module.exports = {
  Ids_Level_Program: 'PROGRAM',
  Ids_Level_Project: 'PROJECT',
  No_Records: 'No records available!!',
  Constants,
  BusinessProcessHierarchy,
  getScoreValue,
  ChangeImpact,
  Communication,
  Channel,
  ContentType,
  WorkLocation,
  StakeholderGroup,
  WorkLocationCity,
  Organization,
  BusinessArea,
  SubBusinessArea,
  ProcessFlow,
  WorkStream,
  Project,
  Program,
  Enterprise,
  getInfluenceScoreValue,
  change_impact_stakeholder_id:
    'StakeholderGroupNews.ChangeImpactsStakeholderMap.StakeholderID',
  change_impact_stakeholder_perception_of_change:
    'StakeholderGroupNews.ChangeImpactsStakeholderMap.PerceptionOfChange',
  stakeholder_group_name: 'StakeholderGroupNews.StakeholderGroupName',
  stakeholder_influence_level: 'StakeholderGroupNews.InfluenceLevel',
  Perception_Of_Change_Neutral: 'Neutral',
  Perception_Of_Change_Positive: 'Positive',
  Perception_Of_Change_Negative: 'Negative',
  Perception_Of_Change_TBD: 'TBD',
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
  activeRecord: '00100000-0000-0000-0000-000000000000',
  communication_stakeholder_id: 'communication_stakeholder_maps.StakeholderID',
  communication_over_due: 'communication_stakeholder_maps.DaysOverDue',
  StakeholderID: 'StakeholderGroupNews.StakeholderID',
  StakeholderGroupName: 'StakeholderGroupNews.StakeholderGroupName',
  ChangeImpact_StakeholderMap_ChangeImpactId:
    'StakeholderGroupNews.ChangeImpactsStakeholderMap.ChangeImpactID',
  ChangeImpact_StakeholderMap_StakeholderID:
    'StakeholderGroupNews.ChangeImpactsStakeholderMap.StakeholderID',
  errorMsg,
  CONTAINER_NAMES,
  GuidPattern: /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i,
  TemplateName: 'Communications-Bulkupload.xlsm',
  TemplateNameDownload: 'Communications.xlsm',
  LOCATION_LEVEL,
  roles,
  OptionsEnum,
  validatePattern,
  INVALID_DATA_ERROR: 'Invalid data provided',
  UIDVALUES_MASTERLIST,
  Quarters,
  FileType: 'csv',
  AllowedIndQuarters,
  level,
  RibbonLevel,
  TEMPLATE_QUERY_TYPE,
  ERROR_MESSAGE,
  ErrorDes: 'Error Description',
  AnyInvalid: 'any.invalid',
  AccentureEmailRegex: /^.+@accenture\.com$/,
  MULTILINE_ALPHA_NUMERIC_PATTERN:  /^(?!\d+$)[\s\w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  ALPHA_NUMERIC_PATTERN: /^(?!\d+$)[ \w\p{P}\p{L}\p{Sc}\p{Sm}\^`]*$/u,
  DATE_FORMAT,
  COMMUNICATION_TEMPLATE_ERROR,
  COMMUNICATION_TEMPLATE_FIELD,
  joiErrMsg,
  TemplateDateFormat: 'MM/DD/YYYY',
  TABLE_CACHE_TTL: 60 * 60 * 24 * 30, // 30 days,
  supportedMimeTypes,
  OnlyOnePipeAllowed:/^(?!\|)(?!.*\|\|)(?!.*\|$).*$/,
  invalidInputJoiValidation,
  missingValueJoiValidation,
  exceedCharacters,
  invalidFormatValidation,
  validationErrorTypebox,
  validationErrorComment,
  defaultTableColumns,
  allTableColumnList,
  columnMapping
};