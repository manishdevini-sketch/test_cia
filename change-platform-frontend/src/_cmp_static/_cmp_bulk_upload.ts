export const bulkUploadSteps = {
  step1: 'Step 1: Download template to update.',
  step2: 'Step 2: Enter your template data.',
  step3: 'Step 3: Upload your CSV file',
};

export const errorMessage = `Oh no! Seems like something went wrong.\n Please check for invalid file size, format, template, or data format—and then try to upload again.`;

export const getErrorMessage = (result) => {
  if (result?.error) {
    return result?.error;
  }
  if (result?.errorMessage === 'SP error check') {
    return 'Oh no! It seems like something went wrong. None of the records could be processed.';
  }
  if (
    result?.fileName?.length > 0 ||
    result?.errorFileName?.length > 0 ||
    result?.errorFileName !== null
  ) {
    if (result.successRecordCount === 0) {
      return `Oh no! It seems like something went wrong. None of the records could be processed. Download the error report for details about the failed records and how to fix them`;
    }
    return `Oh no! It seems like something went wrong. ${result.successRecordCount} records were successfully processed, and ${result.failedRecordCount} records encountered errors. Download the error report for details about the failed records and how to fix them`;
  }
  return `Incorrect file uploaded, Please upload correct file`;
};

export const successMessage = 'Your data was successfully uploaded.';
export const error422Message = 'Your data was successfully uploaded, but has some errors.';
export const successMessageSubHeading =
  'You will find updated project insights and recommendations regarding ';

export const exportDataTitle = 'Export latest data';
export const latestDownload = 'Latest download:';
export const latestUpload = 'Latest upload:';
export const noFileDownload = 'No file. Download a template, add data, and upload.';
export const adminBulkUploadStep1 = 'Download a template, add data, and upload.';
export const downloadTemplate = 'Download template';
export const instructionData = [
  {
    id: '1',
    instruction: 'Follow the instructions in your template and update your data accurately.',
  },
  { id: '2', instruction: 'Validate data. Be sure to Click the ‘Validate’ button.' },
  { id: '3', instruction: 'Export your updated file in a 100 MB or less CSV file.' },
];

export const adminBulkUploadTitle = 'Manage your admin data';
export const bulkUploadTitle = 'Manage your project data';
export const bulkUploadMessage = 'Please wait a moment, the file is being validated.';
export const fileFormatError = 'Invalid file type. Please upload a CSV file.';
export const fileSizeError = 'Invalid file size';
export const fileSizeErrorMessage = 'File size should not be greater then 100 MB.';
export const fileUploadError = 'Error Uploading File.';
export const bulkUploadGetHelp = 'Get help';
export const bulkUploadFAQs = 'Manage data FAQs';
export const bulkUploadContactSupport = 'Contact support';
export const adminBulkUploadTitleWithCompanyName = 'Manage your admin data for [company_name]';

export const manageSelectorModal = {
  header:
    'Updating your change management data is easy. Simply select your program, project, and topic below. All fields are required. If this is a new project, your first upload must be your stakeholder groups.',
  adminHeader: 'Updating your data is easy. Simply select a template below and follow the steps.',
};
export const manageDataSelector = {
  programName: 'Program',
  projectName: 'Project',
  topicName: 'Topic',
  selectProgram: 'Select a program',
  selectProject: 'Select a project',
  selectTopic: 'Select a topic',
  programAltText: 'Click dropdown menu to select your program',
  projectAltText: 'Click dropdown menu to select your project',
  topicAltText: 'Click dropdown menu to select your topic',
  exportBtnAltText: 'Click button to export your latest data',
};

export const manageDataDropzone = {
  clickToSelect: 'Click to select or drag and drop your [CSV] file here.',
  maximumFileSize: '(example.csv) | Maximum file size is 10 MB',
  seeResultsAtText: 'Click button to navigate to the topic.',
};
export const selectorTitle = {
  programSelectorTitle: '1. Program name',
  projectSelectorTitle: '2. Project name',
  topicSelectorTitle: '3. Topic',
  adminTemplateSelectorTitle: 'Topic',
};

export const adminDataLogoUpload = {
  clickToSelect: 'Click to select or drag and drop your file here.',
  maximumFileSize: '(examplefilename.jpg) | Maximum file size is 1 MB.',
  errorMessage: 'Upload failed.',
};

export const bulkUploadNotificationBannerMessage = {
  noStakeholdersMessage:
    'Stakeholder data must be created before adding change impacts and communications.',
  processingMessage: 'Some topics are disabled due to current data updates being processed.',
  noProjectsMessage:
    'No projects are currently available or accessible for this program. Contact your program administrator.',
  isBulkUploadProcess:
    'While your file is uploading and the data is being processed, you may leave this window or switch to another program or project to upload additional data if available.',
};

export const DownloadSectionStaticData = {
  title: 'Download',
  exportTitle: 'Export the template with the current [topicName] data',
  exportButtonTitle: 'Export',
  exportingButtonTitle: 'Exporting...',
  exportBtnAltText: 'Click button to export your latest data',
  lastExportTitle: 'Last export on: [lastModifiedOn] by [lastModifiedBy]',
  lastExportTitleNoData: 'Last export on: N/A',
  instructionsTitle: 'Once you export the file, enter your template data',
  instructions: [
    'Follow the template instructions to add or update your data accurately.',
    'Always use a template with the latest data when uploading new data.',
  ],
  instructionsForUserInfo: [
    'Follow the template instructions to add or update your data accurately.',
    "Select 'Validate' to check for missing or invalid data and generate a CSV file.",
    'Always use a template with the latest data when uploading new data.',
    'Make sure to review the list of user roles along with their assigned permissions.',
    'Refer to the FAQ in the Get help below for details.',
  ],
  previousVersionsTitle: 'Download previous versions',
  previousVersionsSubtitle:
    'These reflect the most recent successful uploads (up to three) and are not intended for future use.',
  previousVersionsDescription: 'These reflect successful uploads only and are not for future use.',
  downloadButtonTitle: 'Download',
  downloadingButtonTitle: 'Downloading...',
  downloadBtnAltText: 'Click button to download previous version',
  previousUploadOn: 'Uploaded on: [lastModifiedOn] by [lastModifiedBy]',
};

export const UploadSectionStaticData = {
  title: 'Upload',
  instructionsTitle: 'Once your template data is ready, upload your file here',
  instructions: [
    'Upon successful data validation, the process of updating the data for the selected topic will begin automatically.',
    "Deleting rows in your file won't remove any data. To delete data, please visit the table for the relevant topic.",
  ],
  instructionsForAdminUserInfo: [
    'Upon successful data validation, the process of updating the data for the selected topic will begin automatically.',
    "Deleting rows in your file won't remove any data. To delete data, select the appropriate option for the row in the template. Removal will depend on the existing project relationships.",
  ],
  instructionsForUserInfo: [
    'Upon successful data validation, the process of updating the data for the selected topic will begin automatically.',
    "Deleting rows in your file won't remove any data. To delete data, select the appropriate option for the row in the template.",
  ],
  successTitle: 'File has been successfully uploaded and processed.',
  processSuccessTitle: 'File has been successfully uploaded and processed.',
  processSuccessDescription:
    'Review the data by selecting "See results" below or upload more data by choosing a different topic above.',
  successDescription:
    'Data updates may take some time. Check the status and review the data by selecting "See Results" below, or upload more data by choosing another project and topic above.',
  uploadSuccessDescription:
    'Review the data by selecting "See results" below or upload more data by choosing a different topic above.',
  uploadErrorTitle:
    'Your file could not be uploaded due to the following error(s). Please select "Retry" to re-upload the file and try again.',
  validationErrorTitle:
    'Your file has the following issue(s) and could not be uploaded. Download the updated file with error descriptions, fix the issues, and select "Retry" to upload again.',
  adminValidationErrorTitle:
    'Your file has some issues and could not be uploaded. Download the updated file with error descriptions, fix the issues and select "Retry" to upload again. ',
  processingErrorTitle:
    'Your data updates could not be processed at this time. Please select "Retry" to re-upload the file and try again.',
  retryButtonTitle: 'Retry',
  seeResultsButtonTitle: 'See Results',
  loadingTitle: 'Please wait while we upload and validate your file. Do not close this window.',
  adminUploadSuccessDescription:
    'Review the data by downloading any of the project data templates (stakeholders, change impacts, or communications).',
  userInfoDescription:
    'Your changes have been successfully saved, including updates to added or removed users and any role modifications. Please contact the DevOps team to finalize user access processing.',
};

export const skipDownloadErrorWarning = {
  title: 'Are you sure you want to exit without downloading the file?',
  body: 'We noticed you haven’t downloaded the updated file with error descriptions. If you close the window or dismiss the message, you will need to upload the file again.',
  okTitleButton: 'Exit',
  cancelTitleButton: 'Go Back',
};

export const errorExportFile = {
  errorMessage: 'The file could not be downloaded. Please try again.',
};

export const errorDownloadFile = {
  errorMessage: (fileName: string) =>
    `The file ${fileName} could not be downloaded. Please try again later.`,
};

export const genericErrorMessage = 'Unable to upload the file due to a system error.';
