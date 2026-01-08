// redux
import { createSlice } from '@reduxjs/toolkit';

// fallback
import { uploadDownloadFallback } from 'src/fallback/cmp/bulkUpload';
import { previousDownloadFallback } from 'src/fallback/cmp/previousDownload';

const initialBulkUploadSummary = {
  totalRecords: 0,
  totalRecordToBeInserted: 0,
  totalRecordInserted: 0,
  totalFailedInserted: 0,
  totalRecordToBeDeactivated: 0,
  totalRecordDeactivated: 0,
  totalRecordFailedToDeactivate: 0,
  errorFileName: null,
};

const initialBulkUploadData = {
  clientId: '',
  projectId: '',
  fileProcessingDetailId: '',
  fileName: '',
};

const initialAdminBulkUploadData = {
  clientId: '',
  fileName: '',
  topic: '',
  adminFileProcessingDetailId: '',
};

const initialState = {
  uploadDownloadData: uploadDownloadFallback,
  previousDownloadData: previousDownloadFallback,
  bulkUploadSummary: initialBulkUploadSummary,
  bulkUploadCIData: initialBulkUploadData,
  bulkUploadStakeholderData: initialBulkUploadData,
  bulkUploadCommData: initialBulkUploadData,
  errorUploadDownloadData: '',
  errorPreviousDownloadData: '',
  errorChangeImpactsTemplate: '',
  files: [] as File[],
  errorStakeholderTemplate: '',
  errorPostBulkUpload: '',
  errorCommunicationTemplate: '',
  errorUploadData: '',
  fileName: '',
  fileData: [],
  isErrorFileDownloaded: false,
  showErrorWarningModal: false,
  onConfirmCallback: () => null,
  hasUploadError: false,
  hasSuccessBulkUpload: false,
  isExportError: false,
  isDownloadError: false,
  bulkUploadOrganizationData: initialAdminBulkUploadData,
  bulkUploadClientConsentData: initialAdminBulkUploadData,
  bulkUploadBPHData: initialAdminBulkUploadData,
  bulkUploadLanguagesData: initialAdminBulkUploadData,
  bulkUploadLocationData: initialAdminBulkUploadData,
  isErrorFileName: null,
  bulkUploadUserInfoData: initialAdminBulkUploadData,
  uploadErrorMsg: [],
};

const slice = createSlice({
  name: 'bulkUpload',
  initialState,
  reducers: {
    setUploadDownloadData(state, action) {
      state.uploadDownloadData = action.payload;
    },
    setErrorUploadDownloadData(state, action) {
      state.errorUploadDownloadData = action.payload;
    },
    setPreviousDownloadData(state, action) {
      state.previousDownloadData = action.payload;
    },
    setErrorPreviousDownloadData(state, action) {
      state.errorPreviousDownloadData = action.payload;
    },
    setErrorUploadData(state, action) {
      state.errorUploadData = action.payload;
    },
    setFiles(state, action) {
      state.files = action.payload;
    },
    setFileName(state, action) {
      state.fileName = action.payload;
    },
    setFileData(state, action) {
      state.fileData = action.payload;
    },
    setErrorPostBulkUpload(state, action) {
      state.errorPostBulkUpload = action.payload;
    },
    setBulkUploadSummary(state, action) {
      state.bulkUploadSummary = action.payload;
    },
    resetBulkUploadState(state) {
      state.bulkUploadSummary = initialBulkUploadSummary;
    },
    setbulkUploadCIData(state, action) {
      state.bulkUploadCIData = action.payload;
    },
    setbulkUploadStakeholderData(state, action) {
      state.bulkUploadStakeholderData = action.payload;
    },
    setbulkUploadCommData(state, action) {
      state.bulkUploadCommData = action.payload;
    },
    resetBulkUploadData(state) {
      state.bulkUploadCIData = initialBulkUploadData;
      state.bulkUploadStakeholderData = initialBulkUploadData;
      state.bulkUploadCommData = initialBulkUploadData;
    },
    setIsErrorFileDownloaded(state, action) {
      state.isErrorFileDownloaded = action.payload;
    },
    setShowErrorWarningModal(state, action) {
      state.showErrorWarningModal = action.payload;
    },
    setOnConfirmCallback(state, action) {
      state.onConfirmCallback = action.payload;
    },
    setHasUploadError(state, action) {
      state.hasUploadError = action.payload;
    },
    setBulkUploadSuccess(state, action) {
      state.hasSuccessBulkUpload = action.payload;
    },
    setIsExportError(state, action) {
      state.isExportError = action.payload;
    },
    setIsDownloadError(state, action) {
      state.isDownloadError = action.payload;
    },
    setBulkUploadOrganizationData(state, action) {
      state.bulkUploadOrganizationData = action.payload;
    },
    setBulkUploadClientConsentData(state, action) {
      state.bulkUploadClientConsentData = action.payload;
    },
    setBulkUploadBPHData(state, action) {
      state.bulkUploadBPHData = action.payload;
    },
    setBulkUploadLanguagesData(state, action) {
      state.bulkUploadLanguagesData = action.payload;
    },
    setBulkUploadLocationData(state, action) {
      state.bulkUploadLocationData = action.payload;
    },
    setIsErrorFileName(state, action) {
      state.isErrorFileName = action.payload;
    },
    setUploadErrorMsg(state, action) {
      state.uploadErrorMsg = action.payload;
    },
    setBulkUploadUserInfoData(state, action) {
      state.bulkUploadUserInfoData = action.payload;
    },
  },
});

// Reducer
export default slice.reducer;

// Actions
export const {
  setUploadDownloadData,
  setErrorUploadDownloadData,
  setPreviousDownloadData,
  setErrorPreviousDownloadData,
  setErrorPostBulkUpload,
  setErrorUploadData,
  setFiles,
  setFileName,
  setFileData,
  setBulkUploadSummary,
  resetBulkUploadState,
  setbulkUploadCIData,
  setbulkUploadStakeholderData,
  setbulkUploadCommData,
  resetBulkUploadData,
  setIsErrorFileDownloaded,
  setShowErrorWarningModal,
  setOnConfirmCallback,
  setHasUploadError,
  setBulkUploadSuccess,
  setIsExportError,
  setIsDownloadError,
  setBulkUploadOrganizationData,
  setBulkUploadClientConsentData,
  setBulkUploadBPHData,
  setBulkUploadLanguagesData,
  setBulkUploadLocationData,
  setIsErrorFileName,
  setBulkUploadUserInfoData,
  setUploadErrorMsg,
} = slice.actions;
