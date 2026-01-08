const sequelize = require('../../config/database');
const { CustomError } = require('@cp/common/src/errors');
const { fileUploadStatus, addFileDetails, updateFileProcessingDetailStatus } = require('../../controller/ChangeImpactFileUploadController');
const sql = require('mssql');
const mssql = require('../../config/mssqldatabase');
// Mock the database modules
jest.mock('../../config/mssqldatabase', () => ({
  executeQuery: jest.fn()
}));

jest.mock("../../config/database", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
      ...originalModule,
      query: jest.fn(),
      QueryTypes: {
          RAW: "raw",
      },
      define: jest.fn(),
  };
});

// Mock blob-related modules
jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(() => ({
    getContainerClient: jest.fn(() => ({
      getBlockBlobClient: jest.fn(() => ({
        downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('test data'))
      }))
    }))
  }))
}));

describe('addFileDetails', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should throw an error if a file is already being processed', async () => {
    sequelize.query.mockResolvedValue([
      [{ Status: 'InProgress' }],
      null
    ]);

    const fileName = 'test.csv';
    const clientId = 1;
    const projectId = 1;
    const userInfoUId = 1;

    await expect(addFileDetails(fileName, clientId, projectId, userInfoUId))
      .rejects.toThrow(new CustomError(
        'The file is already present in InProgress status. Please wait while we process the existing file.',
        422,
        {
          success: false,
          error: 'The file is already present in InProgress status. Please wait while we process the existing file.'
        }
      ));

    expect(sequelize.query).toHaveBeenCalledTimes(1);
  });
});

describe('fileUploadStatus', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should throw a 404 error if no files are associated with the project', async () => {
    mssql.executeQuery.mockResolvedValue([]);

    await expect(fileUploadStatus(1, { userInfoUId: 1 }))
      .rejects.toThrow('No files associated with the project.');
    expect(mssql.executeQuery).toHaveBeenCalledTimes(1);
  });

  it('should return status with null details for Completed status', async () => {
    mssql.executeQuery.mockResolvedValue([{
      Status: 'Completed',
      FileProcessingDetailUId: null,
      FileName: null,
      TotalNumberOfRecords: 100
    }]);

    const result = await fileUploadStatus(1, { userInfoUId: 1 });

    expect(result).toEqual({
      fileProcessingDetailId: null,
      fileName: null,
      status: 'Completed',
      errorMessage: null,
      totalRecords: 100
    });
  });

  it('should return errorMessage for Failed status with SPError', async () => {
    mssql.executeQuery
      .mockResolvedValueOnce([{
        Status: 'Failed',
        FileProcessingDetailUId: null,
        FileName: null,
        TotalNumberOfRecords: null
      }])
      .mockResolvedValueOnce([{
        ErrorDescription: 'Stored Procedure Error'
      }]);

    const result = await fileUploadStatus(1, { userInfoUId: 1 });

    expect(result).toEqual({
      fileProcessingDetailId: null,
      fileName: null,
      status: 'Failed',
      errorMessage: 'Stored Procedure Error'
    });

    expect(mssql.executeQuery).toHaveBeenCalledTimes(2);
  });

  it('should return file details for Failed status without SPError', async () => {
    mssql.executeQuery
      .mockResolvedValueOnce([{
        Status: 'Failed',
        FileProcessingDetailUId: '1234',
        FileName: 'example.csv',
        SuccessRecordsCount: 50,
        FailedRecordsCount: 10
      }])
      .mockResolvedValueOnce([]);

    const result = await fileUploadStatus(1, { userInfoUId: 1 });

    expect(result).toEqual({
      fileProcessingDetailId: '1234',
      fileName: 'example.csv',
      status: 'Failed',
      errorMessage: null,
      successRecordCount: 50,
      failedRecordCount: 10
    });

    expect(mssql.executeQuery).toHaveBeenCalledTimes(2);
  });
});

describe('updateFileProcessingDetailStatus', () => {
  const fileProcessingDetailUId = 'some-uuid';
  const fileStatus = 'Completed';
  const topic = 'CHANGEIMPACT';

  beforeEach(() => {
    mssql.executeQuery.mockClear();
  });

  it('should update the file processing detail status successfully', async () => {
    // Mock successful update
    mssql.executeQuery.mockResolvedValue({});

    const result = await updateFileProcessingDetailStatus(fileProcessingDetailUId, fileStatus, topic);

    expect(mssql.executeQuery).toHaveBeenCalledTimes(1);
    expect(mssql.executeQuery).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE CIFileProcessingDetail'),
      expect.arrayContaining([
        expect.objectContaining({ name: 'fileStatus', value: fileStatus }),
        expect.objectContaining({ name: 'fileProcessingDetailUId', value: fileProcessingDetailUId }),
      ])
    );
    expect(result).toEqual({ success: true });
  });

  it('should handle errors and return success: false', async () => {
    // Mock mssql.executeQuery to throw an error
    mssql.executeQuery.mockRejectedValue(new Error('Database error'));

    const result = await updateFileProcessingDetailStatus(fileProcessingDetailUId, fileStatus, topic);

    expect(result).toEqual({ success: false, error: 'Database error' });
  });

  it('should use the correct table for STAKEHOLDER topic', async () => {
    // Mock successful update
    mssql.executeQuery.mockResolvedValue({});

    await updateFileProcessingDetailStatus(fileProcessingDetailUId, fileStatus, 'STAKEHOLDER');

    expect(mssql.executeQuery).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE FileProcessingDetail'),
      expect.arrayContaining([
        expect.objectContaining({ name: 'fileStatus', value: fileStatus }),
        expect.objectContaining({ name: 'fileProcessingDetailUId', value: fileProcessingDetailUId }),
      ])
    );
  });

  it('should use the correct table for COMMUNICATION topic', async () => {
    // Mock successful update
    mssql.executeQuery.mockResolvedValue({});

    await updateFileProcessingDetailStatus(fileProcessingDetailUId, fileStatus, 'COMMUNICATION');

    expect(mssql.executeQuery).toHaveBeenCalledWith(
      expect.stringContaining('UPDATE FileProcessingDetail'),
      expect.arrayContaining([
        expect.objectContaining({ name: 'fileStatus', value: fileStatus }),
        expect.objectContaining({ name: 'fileProcessingDetailUId', value: fileProcessingDetailUId }),
      ])
    );
  });

  it('should throw an error for an invalid topic', async () => {
    await expect(updateFileProcessingDetailStatus(fileProcessingDetailUId, fileStatus, 'INVALID_TOPIC'))
      .rejects.toThrow('Invalid topic provided');
  });
});