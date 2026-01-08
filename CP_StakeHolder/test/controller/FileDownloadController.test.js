const { CustomError } = require('@cp/common/src/errors');
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");

jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select'
    }
  };
});

jest.mock('../../utils/blob-client', () => ({
  getBlobService: jest.fn()
}));

const { fileDownload, resMiddlewareToHandleFile, fileUpload, fileStatus } = require('../../controller/FileDownloadController');
const { getBlobService } = require('../../utils/blob-client');

describe('FileDownloadController', () => {

describe('fileUpload', () => {


  it('should throw CustomError on failure', async () => {
    const mockJsonData = { key: 'value' };
    const mockUserInfoId = 1;
    const mockError = new Error('Database error');

    // Mocking the error response
    sequelize.query.mockRejectedValue(mockError);

    await expect(fileUpload(mockJsonData, mockUserInfoId)).rejects.toThrow(CustomError);
  });
});

describe('fileStatus', () => {
  it('should return file status', async () => {
    const mockProjectId = '0A56746A-9326-4F22-859B-A61F9BD4DA85';
    const mockUserInfoId = 1;
    const mockFileStatus = { status: 'Completed' };

    // Mocking the sequelize query result
    sequelize.query.mockResolvedValue([[{ Status: 'Completed' }]]);

    const result = await fileStatus(mockProjectId, mockUserInfoId);

    expect(result).toEqual(mockFileStatus);
  });

  it('should return file status - Draft', async () => {
    const mockProjectId = '0A56746A-9326-4F22-859B-A61F9BD4DA85';
    const mockUserInfoId = 1;
    const mockFileStatus = { status: 'Draft' };

    // Mocking the sequelize query result
    sequelize.query.mockResolvedValue([[{ Status: 'Draft' }]]);

    const result = await fileStatus(mockProjectId, mockUserInfoId);

    expect(result).toEqual(mockFileStatus);
  });

  it('should return file status - Processing', async () => {
    const mockProjectId = '0A56746A-9326-4F22-859B-A61F9BD4DA85';
    const mockUserInfoId = 1;
    const mockFileStatus = { status: 'InProgress' };

    // Mocking the sequelize query result
    sequelize.query.mockResolvedValue([[{ Status: 'InProgress' }]]);

    const result = await fileStatus(mockProjectId, mockUserInfoId);

    expect(result).toEqual(mockFileStatus);
  });

  it('should return file status - result empty', async () => {
    const mockProjectId = '0A56746A-9326-4F22-859B-A61F9BD4DA85';
    const mockUserInfoId = 1;

    // Mocking the sequelize query result
    sequelize.query.mockResolvedValue([[]]);

    const result = await fileStatus(mockProjectId, mockUserInfoId);

    expect(result).toEqual(null);
  });


  it('should throw CustomError on failure', async () => {
    const mockProjectId = 'uushs-9596-jdfnjls';
    const mockUserInfoId = 1;
    const mockError = new Error('Database error');

    // Mocking the error response
    sequelize.query.mockRejectedValue(mockError);

    await expect(fileStatus(mockProjectId, mockUserInfoId)).rejects.toThrow(CustomError);
  });
});


describe('resMiddlewareToHandleFile', () => {
  it('should set response headers when fileBuffer is a Buffer', async () => {
    const context = {
      req: {
        query: {
          fileName: 'my test file.xlsm',
        },
      },
      res: {
        query: Buffer.from('some data'),
        headers: {},
      },
    };

    await resMiddlewareToHandleFile(context);

    expect(context.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
    expect(context.res.headers['Content-Disposition']).toContain('attachment; filename=my_test_file_BulkUpload_Error.xlsm');
  });

  it('should not set headers if fileBuffer is not a Buffer', async () => {
    const context = {
      req: {
        query: {
          fileName: 'not_a_buffer.xlsm',
        },
      },
      res: {
        query: 'not_a_buffer',
      },
    };

    await resMiddlewareToHandleFile(context);

    expect(context.res.headers).toBeUndefined();
  });
});

describe('fileDownload', () => {
  it('should return the buffer from blob service', async () => {
    const mockDownloadBuffer = Buffer.from('mocked content');
    const mockBlob = {
      downloadToBuffer: jest.fn().mockResolvedValue(mockDownloadBuffer),
    };

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue(mockBlob),
    });

    const result = await fileDownload('test-file.xlsm');
    expect(result).toEqual(mockDownloadBuffer);
  });
});

describe('fileUpload', () => {
  it('should return parsed data on success', async () => {
    const mockJsonData = { key: 'value' };
    const mockUserInfoId = 1;
    const expectedData = [{ foo: 'bar' }];

    sequelize.query.mockResolvedValue([
      [{
        success: JSON.stringify(true),
        data: JSON.stringify(expectedData),
      }]
    ]);

    const result = await fileUpload(mockJsonData, mockUserInfoId);
    expect(result).toEqual(expectedData);
  });

  it('should throw CustomError when error field exists in response', async () => {
    const mockJsonData = { key: 'value' };
    const mockUserInfoId = 1;

    sequelize.query.mockResolvedValue([
      [{
        error: JSON.stringify([{ message: 'Something went wrong', status: 400 }])
      }]
    ]);

    await expect(fileUpload(mockJsonData, mockUserInfoId)).rejects.toThrow(CustomError);
  });
});

describe('fileStatus', () => {
  it('should return failed file status with error metadata', async () => {
    const mockProjectId = 'some-project';
    const mockUserInfoId = 1;

    const mockData = {
      Status: 'Failed',
      errorfile: 'error_file.xlsm',
      SuccessRecordsCount: 5,
      FailedRecordsCount: 3,
      FileProcessingDetailUId: 'uuid-1234',
      ProgressIndicator: '50%'
    };

    sequelize.query.mockResolvedValue([[mockData]]);

    const result = await fileStatus(mockProjectId, mockUserInfoId);

    expect(result).toEqual({
      status: 'Failed',
      errorFileName: 'error_file.xlsm',
      successRecordCount: 5,
      failedRecordCount: 3,
      fileProcessingDetailId: 'uuid-1234',
      progressIndicator: '50%',
    });
  });
});


})