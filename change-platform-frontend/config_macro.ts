export interface IConfig {
  ssoBaseUrl: string;
  ssoAuthority: string;
  ssoClientId: string;
  ssoTenantId: string;
  apiBaseUrl: string;
  impersonationClientId: string;
  userApiUrl: string;
  paretosChatUri: string;
  paretosFeedbackUri: string;
  paretosKey: string;
  paretosDevClientMapping: string;
  graphProfilePic: string;
  blobUrl: string; 
  logoURL: string;
  blobError: string;
  applicationInsightsConnector: string;
  // Insights Dashboard
  insightsDashboardEnabled: boolean;
  insightsDashboardEnabledMacroValue: string;
  vaChatUrl: string;
  powerBiUrl: string;
  isTrackAPIAppInsightEnabled:string;
  isUserFeedbackEnabled: string;
  isAdminOptionEnabled: string;
  bulkuploadCompleted: string;

  // rum script configuration variables
  rumGenwizid: string;
  rumApplicationName: string;
  rumApplicationversion: string;
  rumEnviornment: string;
  rumTenant: string;
  rumScriptURL: string;

  fileSizeLimit:string;
}

// config_macro.ts file will be used to replace the config.ts file in the different environments
// The values are taken from the key-vault and replaced here.
const configuration: IConfig = {
  // SSO Config
  ssoBaseUrl: "{CPWebConsoleBaseURL}",
  ssoAuthority: "https://login.microsoftonline.com/{CPTenantID}",
  ssoClientId: "{CPWebConsoleClientID}",
  ssoTenantId: "{CPTenantID}",

  // API Config
  apiBaseUrl: "{CPWebAPIBaseURL}",
  impersonationClientId: "{CPWebAPIClientID}",
  userApiUrl: "{CPUserAPIURL}",

  // Paretos Config
  paretosChatUri: "{CPParetosChatURI}",
  paretosFeedbackUri: "{CPParetosFeedbackURI}",
  paretosKey: "{CPParetosKey}",
  paretosDevClientMapping: "{CPParetosDevClientMapping}",

  // Photo Graph
  graphProfilePic: "{CPGraphProfilePicURL}", 

  // Blob URL for Bulk Upload 
  blobUrl: "{CPBlobURL}", 

  // Logo Blob 
  logoURL: "{CPlogoURL}",

  blobError: "{CPBlobError}",
  
  bulkuploadCompleted: "{CPBulkUploadCompleted}",

  // application insights connector string
  applicationInsightsConnector: '{CPApplicationInsightsConnectionString}',

  // enables insights dashboard 
  // used to determine homepage route
  insightsDashboardEnabled: true,
  insightsDashboardEnabledMacroValue: "{CPInsightsDashboardEnabled}",
  vaChatUrl: "{CPVATextChatURL}",

  // Power BI URL REPORT
  powerBiUrl: "{CPPowerBIURL}",
  isTrackAPIAppInsightEnabled:"{isTrackAPIAppInsightEnabled}",
  isUserFeedbackEnabled: "{IsUserFeedbackEnabled}",
  isAdminOptionEnabled: "{IsAdminOptionEnabled}",

  // RUM script configuration
  rumGenwizid: "{RumGenwizID}",
  rumApplicationName: "{RumApplicationName}",
  rumApplicationversion: "{RumApplicationVersion}",
  rumEnviornment: "{RumEnvironment}",
  rumTenant: "{RumTenant}",
  rumScriptURL: "{RumScriptURL}",

  fileSizeLimit:"{CPFileSizelimit}",
};

configuration.insightsDashboardEnabled = (configuration.insightsDashboardEnabledMacroValue === "true");
// ensure this string is empty if not replaced
configuration.paretosDevClientMapping = (configuration.paretosDevClientMapping.startsWith('{')) ? "" : configuration.paretosDevClientMapping;

export default configuration;
