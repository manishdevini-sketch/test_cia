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
  applicationInsightsConnector: string;
  // used to determine hmepage route
  insightsDashboardEnabled: boolean;
  vaChatUrl: string;
  powerBiUrl: string;
  logoURL: string;
  blobError: string;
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
  fileSizeLimit: number;
}

// config_macro.ts file will be used to replace the config.ts file in the different environments
// The values are taken from the key-vault and replaced here.
const configuration: IConfig = {
  // SSO Config
  ssoBaseUrl: "http://localhost:3000/",
  ssoAuthority: "https://login.microsoftonline.com/f3211d0e-125b-42c3-86db-322b19a65a22",
  ssoClientId: "a7ee8f81-88e7-4bbd-8d20-ae54b1bdcfff",
  ssoTenantId: "f3211d0e-125b-42c3-86db-322b19a65a22",

  // API Config
  apiBaseUrl: "https://changeplatformapi-dev.accenture.com",
  impersonationClientId: "5e21a990-9f19-4013-bc92-34073cac2a53",
  userApiUrl: "https://cmp-prototype-api.azurewebsites.net/api/auth-service",
  // Paretos Config
  paretosChatUri: "https://business-chat.dev.paretos.com/v1/chat",
  paretosFeedbackUri: "https://business-chat.dev.paretos.com/v1/feedback",
  paretosKey: "paretos-key-do-not-change-this-with-actual-key",
  // update this to send specific client mappings to paretos chat
  // realClientName|mappedClientName
  paretosDevClientMapping: "",

  // Photo Graph
  graphProfilePic: "https://graph.microsoft.com/v1.0/me/photo/$value",

  // Blob URL for Bulk Upload
  blobUrl: "https://stdvcmpcommon.blob.core.windows.net/bulkupload-new",

  logoURL: "https://stdvcmpcommon.blob.core.windows.net/client-logo",

  blobError: "https://stdvcmpcommon.blob.core.windows.net/bulkupload-error",

  bulkuploadCompleted: "https://stdvcmpcommon.blob.core.windows.net/bulkupload-completed",


  // application insights connector string
  applicationInsightsConnector: "InstrumentationKey=df54e5b5-73be-4e08-b5ee-015d435548eb;IngestionEndpoint=https://eastus-8.in.applicationinsights.azure.com/;LiveEndpoint=https://eastus.livediagnostics.monitor.azure.com/;ApplicationId=dd128a9c-6d83-4d55-a1bb-224d90ec8b58",

  // used when determining default homepage 
  insightsDashboardEnabled: true,
  vaChatUrl: "https://changeplatformapi-dev.accenture.com/virtualagent/v1/api/response",

  // Power BI URL REPORT
  powerBiUrl: "https://app.powerbi.com/reportEmbed?reportId=5711d0e9-4ead-4ce9-bc73-7e4d537654ca&autoAuth=true&ctid=e0793d39-0939-496d-b129-198edd916feb",
  isTrackAPIAppInsightEnabled: "true",
  isUserFeedbackEnabled: "false",
  isAdminOptionEnabled: "true",

  // RUM script configuration
  rumGenwizid: "be9d230c-9b3d-4828-9e9c-8dfa36ea9b76",
  rumApplicationName: "ReNav",
  rumApplicationversion: "ver1.0.0",
  rumEnviornment: "development",
  rumTenant: "tentant5",
  rumScriptURL: "https://genwiz-observability.com:8443/RUMPerformanceMetrics.js",

  fileSizeLimit:10485760, // 10 MB
};

export default configuration;
