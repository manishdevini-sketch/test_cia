import reducer, {
  setUploadDownloadData,
  setErrorUploadDownloadData,
  setPreviousDownloadData,
  setErrorPreviousDownloadData,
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
  setUploadErrorMsg,
  setBulkUploadUserInfoData,
} from 'src/redux/slices/bulkUpload'; // Update the path as needed

const initialState = reducer(undefined, { type: '@@INIT' });

describe('bulkUpload slice', () => {
  it('should handle initial state', () => {
    expect(initialState).toBeDefined();
    expect(initialState.files).toEqual([]);
    expect(initialState.fileName).toBe('');
  });

  it('should handle setUploadDownloadData', () => {
    const data = { example: 'data' };
    const state = reducer(initialState, setUploadDownloadData(data));
    expect(state.uploadDownloadData).toEqual(data);
  });

  it('should handle setErrorUploadDownloadData', () => {
    const error = 'Something went wrong';
    const state = reducer(initialState, setErrorUploadDownloadData(error));
    expect(state.errorUploadDownloadData).toBe(error);
  });

  it('should handle setPreviousDownloadData', () => {
    const data = { files: ['file1', 'file2'] };
    const state = reducer(initialState, setPreviousDownloadData(data));
    expect(state.previousDownloadData).toEqual(data);
  });

  it('should handle setFiles', () => {
    const files = [new File([''], 'test.csv')];
    const state = reducer(initialState, setFiles(files));
    expect(state.files).toEqual(files);
  });

  it('should handle setFileName', () => {
    const state = reducer(initialState, setFileName('upload.csv'));
    expect(state.fileName).toBe('upload.csv');
  });

  it('should handle setFileData', () => {
    const data = [{ id: 1 }];
    const state = reducer(initialState, setFileData(data));
    expect(state.fileData).toEqual(data);
  });

  it('should handle setBulkUploadSummary', () => {
    const summary = {
      totalRecords: 10,
      totalRecordToBeInserted: 5,
      totalRecordInserted: 4,
      totalFailedInserted: 1,
      totalRecordToBeDeactivated: 0,
      totalRecordDeactivated: 0,
      totalRecordFailedToDeactivate: 0,
      errorFileName: 'errors.csv',
    };
    const state = reducer(initialState, setBulkUploadSummary(summary));
    expect(state.bulkUploadSummary).toEqual(summary);
  });

  it('should handle setbulkUploadCIData', () => {
    const data = {
      clientId: '123',
      projectId: '456',
      fileProcessingDetailId: '789',
      fileName: 'ci.csv',
    };
    const state = reducer(initialState, setbulkUploadCIData(data));
    expect(state.bulkUploadCIData).toEqual(data);
  });

  it('should handle resetBulkUploadData', () => {
    const modified = {
      ...initialState,
      bulkUploadCIData: {
        clientId: 'X',
        projectId: 'Y',
        fileProcessingDetailId: 'Z',
        fileName: 'abc',
      },
    };
    const state = reducer(modified, resetBulkUploadData());
    expect(state.bulkUploadCIData).toEqual({
      clientId: '',
      projectId: '',
      fileProcessingDetailId: '',
      fileName: '',
    });
  });

  it('should handle setIsErrorFileDownloaded', () => {
    const state = reducer(initialState, setIsErrorFileDownloaded(true));
    expect(state.isErrorFileDownloaded).toBe(true);
  });

  it('should handle setShowErrorWarningModal', () => {
    const state = reducer(initialState, setShowErrorWarningModal(true));
    expect(state.showErrorWarningModal).toBe(true);
  });

  it('should handle setOnConfirmCallback', () => {
    const callback = jest.fn();
    const state = reducer(initialState, setOnConfirmCallback(callback));
    expect(state.onConfirmCallback).toBe(callback);
  });

  it('should handle setHasUploadError', () => {
    const state = reducer(initialState, setHasUploadError(true));
    expect(state.hasUploadError).toBe(true);
  });

  it('should handle setBulkUploadSuccess', () => {
    const state = reducer(initialState, setBulkUploadSuccess(true));
    expect(state.hasSuccessBulkUpload).toBe(true);
  });

  it('should handle setIsExportError', () => {
    const state = reducer(initialState, setIsExportError(true));
    expect(state.isExportError).toBe(true);
  });

  it('should handle setIsDownloadError', () => {
    const state = reducer(initialState, setIsDownloadError(true));
    expect(state.isDownloadError).toBe(true);
  });

  it('should handle setBulkUploadOrganizationData', () => {
    const data = {
      clientId: 'X',
      fileName: 'file.csv',
      topic: 'org',
      adminFileProcessingDetailId: 'id',
    };
    const state = reducer(initialState, setBulkUploadOrganizationData(data));
    expect(state.bulkUploadOrganizationData).toEqual(data);
  });

  it('should handle setIsErrorFileName', () => {
    const state = reducer(initialState, setIsErrorFileName('errors.csv'));
    expect(state.isErrorFileName).toBe('errors.csv');
  });

  it('should handle setUploadErrorMsg', () => {
    const errors = ['Error 1', 'Error 2'];
    const state = reducer(initialState, setUploadErrorMsg(errors));
    expect(state.uploadErrorMsg).toEqual(errors);
  });

  it('should handle setErrorPreviousDownloadData', () => {
    const error = 'Fetch failed';
    const state = reducer(initialState, setErrorPreviousDownloadData(error));
    expect(state.errorPreviousDownloadData).toBe(error);
  });

  it('should update multiple fields sequentially', () => {
    let state = reducer(initialState, setFileName('file.csv'));
    state = reducer(state, setFiles([new File([''], 'file.csv')]));
    expect(state.fileName).toBe('file.csv');
    expect(state.files.length).toBe(1);
  });
});
