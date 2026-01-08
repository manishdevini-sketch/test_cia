const { fileStatus } = require('../../controller/FileDownloadController');
const { executeQuery } = require('../../config/mssqldatabase');
const sql = require('mssql');
const { CustomError } = require('@cp/common/src/errors');
const { fileDownload } = require('../../controller/FileDownloadController');
const { getBlockBlobClient } = require('../../utils/blob-client');
const { CONTAINER_NAMES } = require('../../config/constant');
const { fileUpload } = require('../../controller/FileDownloadController');
const { resMiddlewareToHandleFile } = require('../../controller/FileDownloadController');
const { replace } = require('lodash');

jest.mock('../../config/mssqldatabase');
jest.mock('mssql');
jest.mock('../../utils/blob-client');
jest.mock('lodash', () => {
  const originalLodash = jest.requireActual('lodash');
  return {
    ...originalLodash,
    replace: jest.fn(),
    cloneDeep: jest.fn((obj) => originalLodash.cloneDeep(obj)), // Use lodash's cloneDeep function
  };
});


describe('fileStatus', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should return null if no records are found', async () => {
    executeQuery.mockResolvedValue([]);

    const result = await fileStatus('projectId', 'userInfoId');

    expect(result).toBeNull();
  });

  it('should return status and fileProcessingDetailId if status is Draft, Completed, or InProgress', async () => {
    executeQuery.mockResolvedValue([{ Status: 'Draft', FileProcessingDetailUId: 'fileProcessingDetailId' }]);

    const result = await fileStatus('projectId', 'userInfoId');

    expect(result).toEqual({ status: 'Draft', fileProcessingDetailId: 'fileProcessingDetailId' });
  });

  it('should return status, errorFileName, successRecordCount, failedRecordCount, and fileProcessingDetailId if status is Failed', async () => {
    executeQuery.mockResolvedValue([{
      Status: 'Failed',
      errorfile: 'errorFileName',
      SuccessRecordsCount: 10,
      FailedRecordsCount: 5,
      FileProcessingDetailUId: 'fileProcessingDetailId'
    }]);

    const result = await fileStatus('projectId', 'userInfoId');

    expect(result).toEqual({
      status: 'Failed',
      errorFileName: 'errorFileName',
      successRecordCount: 10,
      failedRecordCount: 5,
      fileProcessingDetailId: 'fileProcessingDetailId'
    });
  });

  it('should throw a CustomError if an error occurs', async () => {
    const errorMessage = 'Database error';
    executeQuery.mockRejectedValue(new Error(errorMessage));

    await expect(fileStatus('projectId', 'userInfoId')).rejects.toThrow(CustomError);
    await expect(fileStatus('projectId', 'userInfoId')).rejects.toThrow(errorMessage);
  });

  // it('should close the SQL connection after execution', async () => {
  //   executeQuery.mockResolvedValue([[]]);

  //   await fileStatus('projectId', 'userInfoId');

  //   expect(sql.close).toHaveBeenCalled();
  // });
});

describe('fileUpload', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should upload file and return fileProcessingDetailId', async () => {
    const jsonData = { key: 'value' };
    const userInfoId = 'userInfoId';
    const mockResponse = [{ fileProcessingDetailId: 'fileProcessingDetailId' }];
    executeQuery.mockResolvedValue(mockResponse);

    const result = await fileUpload(jsonData, userInfoId);

    expect(result).toEqual({ fileProcessingDetailId: 'fileProcessingDetailId' });
    expect(executeQuery).toHaveBeenCalledWith(
      `EXEC [usp_level04andcommsfileupload] @jsonData, @topic, @userInfoUId`,
      [
        { name: 'jsonData', type: sql.NVarChar, value: JSON.stringify(jsonData) },
        { name: 'topic', type: sql.NVarChar, value: 'COMMUNICATION' },
        { name: 'userInfoUId', type: sql.NVarChar, value: userInfoId }
      ]
    );
  });

  it('should return message if response contains message', async () => {
    const jsonData = { key: 'value' };
    const userInfoId = 'userInfoId';
    const mockResponse = [{ message: 'Upload successful' }];
    executeQuery.mockResolvedValue(mockResponse);

    const result = await fileUpload(jsonData, userInfoId);

    expect(result).toEqual({ message: 'Upload successful' });
  });

  it('should throw CustomError if response contains error', async () => {
    const jsonData = { key: 'value' };
    const userInfoId = 'userInfoId';
    const mockResponse = [{ error: JSON.stringify([{ message: 'Error occurred', status: 500 }]) }];
    executeQuery.mockResolvedValue(mockResponse);

    await expect(fileUpload(jsonData, userInfoId)).rejects.toThrow(CustomError);
    await expect(fileUpload(jsonData, userInfoId)).rejects.toThrow('Error occurred');
  });

  it('should throw CustomError if an error occurs', async () => {
    const jsonData = { key: 'value' };
    const userInfoId = 'userInfoId';
    const errorMessage = 'Database error';
    executeQuery.mockRejectedValue(new Error(errorMessage));

    await expect(fileUpload(jsonData, userInfoId)).rejects.toThrow(CustomError);
    await expect(fileUpload(jsonData, userInfoId)).rejects.toThrow(errorMessage);
  });
});

describe('fileDownload', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should download the file and return its buffer', async () => {
    const fileName = 'testFile.csv';
    const mockBuffer = Buffer.from('file content');
    const mockBlobClient = {
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockResolvedValue(mockBuffer)
    };

    getBlockBlobClient.mockReturnValue(mockBlobClient);

    const result = await fileDownload(fileName);

    expect(result).toBe(mockBuffer);
    expect(getBlockBlobClient).toHaveBeenCalled();
    expect(mockBlobClient.getContainerClient).toHaveBeenCalledWith(CONTAINER_NAMES.Error, fileName);
    expect(mockBlobClient.getBlockBlobClient).toHaveBeenCalledWith(fileName);
    expect(mockBlobClient.downloadToBuffer).toHaveBeenCalled();
  });

  it('should throw an error if download fails', async () => {
    const fileName = 'testFile.csv';
    const errorMessage = 'Download error';
    const mockBlobClient = {
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockRejectedValue(new Error(errorMessage))
    };

    getBlockBlobClient.mockReturnValue(mockBlobClient);

    await expect(fileDownload(fileName)).rejects.toThrow(errorMessage);
    expect(getBlockBlobClient).toHaveBeenCalled();
    expect(mockBlobClient.getContainerClient).toHaveBeenCalledWith(CONTAINER_NAMES.Error, fileName);
    expect(mockBlobClient.getBlockBlobClient).toHaveBeenCalledWith(fileName);
    expect(mockBlobClient.downloadToBuffer).toHaveBeenCalled();
  });
});

describe('resMiddlewareToHandleFile', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should set the correct headers if fileBuffer is a buffer', async () => {
    const context = {
      req: {
        query: {
          fileName: 'test file.csv',
        },
      },
      res: {
        body: Buffer.from('file content'),
        headers: {},
      },
    };

    replace.mockImplementation((str, search, replacement) => str.replace(search, replacement));

    await resMiddlewareToHandleFile(context);

    expect(replace).toHaveBeenCalledWith('test file.csv', ' ', '_');
    expect(context.res.headers).toEqual({
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': 'attachment; filename=test_file_BulkUpload_Error.csv',
    });
  });

  it('should not set headers if fileBuffer is not a buffer', async () => {
    const context = {
      req: {
        query: {
          fileName: 'test file.csv',
        },
      },
      res: {
        body: 'file content',
        headers: {},
      },
    };

    await resMiddlewareToHandleFile(context);

    expect(context.res.headers).toEqual({});
  });
});

