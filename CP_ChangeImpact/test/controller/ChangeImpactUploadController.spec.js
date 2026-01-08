const { CustomError } = require('@cp/common')
const XlsxPopulate = require('xlsx-populate')
const { RestError } = require('@azure/storage-blob')
const sequelize = require('../../config/database')
const ClientLabelMapping = require('../../models/ClientLabelMapping')
const {
  getBlockBlobClient,
  getBlobService,
} = require('../../utils/blob-client')
const {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadSchedular,
  changeImpactIntermediate,
} = require('../../controller/ChangeImpactUploadController')
const { invalidateSHTableCache } = require('../../utils/invalidate-sh-table-cache')
const { redis } = require('../../redis')
const axios = require("axios");
const { API_ROLES } = require('@cp/common/src/enum')
const { getRequest } = require("../../config/mssqldatabase");


jest.mock("axios")

jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
    },
    define: jest.fn(),
  }
})

jest.mock('xlsx-populate')
jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(),
  getBlobService: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>'
    ),
}))

jest.mock('../../models/ClientLabelMapping', () => ({
  findAll: jest.fn(),
}))

jest.mock('../../utils/invalidate-sh-table-cache')

jest.mock('../../config');

jest.mock('@azure/msal-node', () => {
  return {
      ConfidentialClientApplication: jest.fn().mockImplementation(() => ({
          acquireTokenByClientCredential: jest.fn().mockResolvedValue({
              accessToken: 'mocked-access-token',
          }),
      })),
  };
});

jest.mock('../../config/mssqldatabase', () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn(),
}));

const mockContext = {
  roles: [API_ROLES.EnterpriseAdminEditor],
  userInfoUId: 'myTestUserId'
};
describe('bulkUploadData', () => {
  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ])
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_changeimpactbulkupload]')) {
        return [[{ success: 'success' }]]
      } else if (data.includes('Project')) {
        return [[[{ name: 'xyz' }]]]
      } else if (data.includes('ChangeImpact') && data.includes('ChangeImpactUId,')){
        return [
          [
            {
              ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
      } else if(data.includes('userinfo')){
        return [[{name: 'John Doe'}]]
      }else {
        return [[]]
      }
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    const result = await bulkUploadData(
      'abc-1-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.errorFileName).toEqual(null)
    expect(result.message).toEqual('Success')
    expect(invalidateSHTableCache).toHaveBeenCalled();
    expect(redis.del).toHaveBeenCalled();
  })

  it('Negative scenario- Invalid data ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n,Work_loc122,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadData(
      'abc-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      mockContext
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
    expect(invalidateSHTableCache).not.toHaveBeenCalled();
    expect(redis.del).not.toHaveBeenCalled();
  })

  it('Negative scenario- file upload failed ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: false } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadData(
      'abc-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      mockContext
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  
  it('Negative scenario- SP failed ', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_changeimpactbulkupload]')) {
        return [
          [
            {
              error:
                '[{"status":"400","message":{"success":"Failed","ERROR":"Error from DB"}}]',
              ERROR:
                '[{"status":"400","message":{"success":"Failed","ERROR":"Error from DB"}}]',
            },
          ],
        ]
      } else if (data.includes('Project')) {
        return [[[{ name: 'xyz' }]]]
      } else if (data.includes('ChangeImpact') && data.includes('ChangeImpactUId,')){
        return [
          [
            {
              ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
      } else if(data.includes('userinfo')){
        return [[{name: 'John Doe'}]]
      }else {
        return [[]]
      }
    })
    await expect(bulkUploadData(
        'abc-1-1.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      )
    ).rejects.toThrow(CustomError)
  })

  it('Negative scenario- Not Unique title ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes\n,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadData(
      'abc-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      mockContext
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario-invalid number values  ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,122,123,123,123,123,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes\n,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadData(
      'abc-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      mockContext
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario-invalid  values with ; ', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,a;a,a;a,a;a,a;a,a;a,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes\n,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadData(
      'abc-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      mockContext
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })
  it('Negative scenario- No labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([])
    await expect(
      bulkUploadData(
        'abc-1.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Missing labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
    ])
    await expect(
      bulkUploadData(
        'abc-1.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow(Error)
  })
})

describe('bulkUploadDataV2', () => {
  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ])

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
            )
          ),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockResolvedValue('abc.xlsm'),
    })

    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_changeimpactbulkupload]')) {
        return [[{ success: 'success' }]]
      } else if (data.includes('Project')) {
        return [[{ name: 'xyz' }]]
      } else if (data.includes('UserInfo')) {
        return [[{ name: 'John Doe' }]]
      } else if (data.includes('client')) {
        return [[{ name: 'client1' }]]
      } else if (data.includes('ChangeImpact') && data.includes('ChangeImpactUId,')) {
        return [
          [
            {
              ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
      } else {
        return [[]]
      }
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    const result = await bulkUploadDataV2(
      'abc-1-1.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730'
    )
    expect(result).toEqual({
      success: true,
      totalRecordToBeInserted: 1,
      totalRecordInserted: 1,
      totalFailedInserted: 0,
      errorFileName: null,
    })
    expect(invalidateSHTableCache).toHaveBeenCalled();
    expect(redis.del).toHaveBeenCalled();
  })

  it('success scenario - partial inserts with invalid records', async () => {
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes\n""'
            )
          ),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      // generateErrorFileInErrorContainer: jest
      //   .fn()
      //   .mockResolvedValue('abc.xlsm'),
    })

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);

    const result = await bulkUploadDataV2(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    )

    expect(result).toHaveProperty("errorFileName")
    expect(result).toHaveProperty("totalRecordToBeInserted")
    expect(result).toHaveProperty("totalRecordInserted")
    expect(result).toHaveProperty("totalFailedInserted")
  })

  it('negative scenario -  with invalid records of unique title', async () => {

    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes\n,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      console.log('data', data)
      if (data.includes('[usp_changeimpactbulkupload]')) {
        return [[{ success: 'success' }]]
      } else if (data.includes('Project')) {
        return [[{ name: 'xyz' }]]
      } else if (data.includes('UserInfo')) {
        return [[{ name: 'John Doe' }]]
      } else if (data.includes('ChangeImpact') && data.includes('ChangeImpactUId,')) {
        return [
          [
            {
              ChangeImpactUId: 'AB7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
      } else {
        return [[]]
      }
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);

    const result = await bulkUploadDataV2(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    )

    expect(result).toHaveProperty("errorFileName")
    expect(result).toHaveProperty("totalRecordToBeInserted")
    expect(result).toHaveProperty("totalRecordInserted")
    expect(result).toHaveProperty("totalFailedInserted")
  })

  it('negative scenario -  with invalid records of deleted ci', async () => {

    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change Positive,Perception of Change Negative,Perception of Change Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes\n,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      console.log('data', data)
      if (data.includes('[usp_changeimpactbulkupload]')) {
        return [[{ success: 'success' }]]
      } else if (data.includes('Project')) {
        return [[{ name: 'xyz' }]]
      } else if (data.includes('UserInfo')) {
        return [[{ name: 'John Doe' }]]
      } else if (data.includes('ChangeImpact') && data.includes('ChangeImpactUId,')) {
        return [
          [],
        ]
      } else {
        return [[
          {
            ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC'
          },
        ]]
      }
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadDataV2(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    )

    expect(result).toHaveProperty("errorFileName")
    expect(result).toHaveProperty("totalRecordToBeInserted")
    expect(result).toHaveProperty("totalRecordInserted")
    expect(result).toHaveProperty("totalFailedInserted")
  })

  it('negative scenario - all records are invalid', async () => {
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n,,\n,,'
            )
          ),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockResolvedValue('abc.xlsm'),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    const result = await bulkUploadDataV2(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    )

    expect(result).toHaveProperty("errorFileName")
    expect(result).toHaveProperty("totalRecordToBeInserted")
    expect(result).toHaveProperty("totalRecordInserted")
    expect(result).toHaveProperty("totalFailedInserted")
    expect(invalidateSHTableCache).not.toHaveBeenCalled();
    expect(redis.del).not.toHaveBeenCalled();
  })

  it('negative scenario - file not found', async () => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockRejectedValue(new RestError()),
      }),
    })

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(RestError)
  })

  it('negative scenario - copying blob to completed container error', async () => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
            )
          ),
      }),
      moveBlobToCompletedContainer: jest
        .fn()
        .mockRejectedValue(new RestError()),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockResolvedValue('abc.xlsm'),
    })

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(RestError)
  })

  it('negative scenario - generate error file error', async () => {
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n,""')
          ),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockRejectedValue(new RestError()),
    })

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn()
      .mockRejectedValue(new RestError()),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,01/11/2024,01/11/2024,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);
    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(RestError)
  })

  
  it('negative scenario - generate error file error 2', async () => {
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })

    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n,""')
          ),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockRejectedValue(new RestError()),
    })

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn()
      .mockRejectedValue(new RestError()),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,,,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),my;Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    const mockRequest = {
      query: jest.fn().mockResolvedValue({ recordsets: [[[]]] })
    };
    getRequest.mockResolvedValue(mockRequest);

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(RestError)
  })

  it('negative scenario - generate error file error 3', async () => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n,""')
          ),
      }),
      moveBlobToCompletedContainer: jest.fn(),
      generateErrorFileInErrorContainer: jest
        .fn()
        .mockRejectedValue(new RestError()),
    })

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn()
      .mockRejectedValue(new RestError()),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Change Summary,Current State,Future State,Owner,Level 4,Perception of Change - Positive,Perception of Change - Negative,Perception of Change - Neutral,Degree of Impact: People,Degree of Impact: Technology,Degree of Impact: Process,Start Date,End Date,Risk Level,Risk Likelihood,Locations Level 2,Locations Level 2,Locations Level 3,Process Order1,Process Order2,Process Order3,Workstreams,Project Dependencies,Notes\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Work_loc122,T2002,Active,Active,Raj2,A&B|Active Steering Team|Baseline|Board of Directors|Business Analysts|Cloud Native|Cyber Security|Project Leadership|Steering Committee,,,,Very Low,Very Low,Very Low,,,TBD,TBD,India|USA,AndhraPradesh|Telagana|Texas,,A,B,C,Operations|Contact center,Digital Collaboration Hub Project|Business Transformation (Corporate Functions),my;Notes'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(Error)
  })

  it('negative scenario - file size exceeds maximum allowable bytes', async () => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest
          .fn()
          .mockResolvedValue({ contentLength: 10 * 1024 * 1024 + 1 }),
      }),
    })

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(CustomError)
  })

  it('negative scenario - file upload failed, DB connection issue', async () => {
    sequelize.query.mockRejectedValue(new Error())

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(Error)
  })

  it('negative scenario - No labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([])
    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(Error)
  })

  it('negative scenario - missing labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
    ])
    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(Error)
  })
})

describe('bulkUploadSchedular', () => {
  let context;

  
  const mockSubcategoryScores = [
    {
      AIGeneratedFields: {
        Categories: {
          People: 2,
          Process: 4,
          Technology: 2,
        },
          Subcategories: {
            People: {
              EmployeeExperience: 3,
              Leadership: 5,
              CultureAndBehavior: 1,
              LearningOrSkilling: 3,
              IDE: 2,
            },
            Process: {
              OpModel: 2,
              ProcessAndProcedures: 3,
              OrgDesign: 4,
              RolesAndResponsibilities: 5,
              WaysOfWorking: 1,
              Governance: 4,
              Sustainability: 2,
            },
            Technology: {
              DataAndAnalytics: 3,
              InsightsAndReporting: 4,
              Security: 1,
              SystemsAndPlatforms: 2,
              ToolsAndTemplates: 4,
            },
          },
      },
    },
  ];

  beforeEach(() => {
    context = {
      log: jest.fn(),
      res: null,
    };

    // Mock sequelize.query to simulate database interactions
    sequelize.query = jest
      .fn()
      .mockImplementation((query) => {
        if (query.includes('usp_getciintermediatesubcategories')) {
          return Promise.resolve([
                          {
                ChangeImpactUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFA',
                ChangeSummary: 'Summary 1',
                People: 5,
                Process: 8,
                Technology: 6,
                EmployeeExperience: 7,
                Leadership: 9,
                CultureAndBehavior: 4,
                LearningOrSkilling: 3,
                IDE: 8,
                OpModel: 7,
                ProcessAndProcedures: 6,
                OrgDesign: 9,
                RolesAndResponsibilities: 5,
                WaysOfWorking: 8,
                Governance: 9,
                Sustainability: 7,
                DataAndAnalytics: 8,
                InsightsAndReporting: 6,
                Security: 9,
                SystemsAndPlatforms: 7,
                ToolsAndTemplates: 8,
              },
          ]);
        } else if (query.includes('usp_changeimpactbulkuploadbyschedular_v1')) {
          return Promise.resolve([
            [
              {
                FileName:
                  'ChangeImpacts_New location feature_16-Dec-2024_15-51-05.csv'             
              },
            ],
          ]);
        }
        return Promise.resolve([]);
      });

    // Mock blobService to simulate blob operations
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockResolvedValue('mockBlobData'),
      moveBlobToCompletedContainer: jest.fn().mockResolvedValue(true),
    });

    // Mock the invalidateSHTableCache function
    //invalidateSHTableCache = jest.fn().mockResolvedValue(true);

    // Mock redis.del to simulate cache deletion
    redis.del = jest.fn().mockResolvedValue(true);

    // Mock callPythonAPI
    axios.post.mockResolvedValue({ data: mockSubcategoryScores }); 
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it.skip('should execute the bulk upload scheduler successfully', async () => {
    const result = await bulkUploadSchedular(context);

    expect(context.log).toHaveBeenCalledWith('Triggered python API!');
    expect(context.log).toHaveBeenCalledWith('CI Bulk Upload Schedular Started!');

    expect(result).toBeDefined();
    expect(result[0][0]).toHaveProperty(
      'FileName',
      'ChangeImpacts_New location feature_16-Dec-2024_15-51-05.csv'
    );
  });
  
});




describe('changeImpactIntermediate', () => {

 
  let context;

  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ])
       context = {
      log: Object.assign(jest.fn(), {
          info: jest.fn(), 
      }),
  };
  });

 
  it('should log and return when no draft records are found', async () => {
    // console.log('getCIDraftRecord222222final', getCIDraftRecord.mock.calls,"^^^^^",getCIDraftRecord);

    sequelize.query.mockResolvedValue([[]]); // Mock empty result
      await changeImpactIntermediate(context);

    // Check if the logs contain the correct messages
    expect(context.log).toHaveBeenCalledWith("File processing started");
    expect(context.log).toHaveBeenCalledWith("No File found in Draft status");

  
  });


  it('should proceed with file processing when draft records are found', async () => {
    // Mock the blob data
    const mockBlobData = Buffer.from('key1,value1\n');
    const mockBlob = {
      downloadToBuffer: jest.fn().mockResolvedValue(mockBlobData),
    };
  
    // Mock the necessary functions
    jest.mock('../../utils/blob-client', () => ({
      getBlobService: jest.fn().mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue(mockBlob),
      }),
    }));

   
    // Mock sequelize query to return a valid draft record
    const draftRecord = {
      FileName: 'testfile.csv',
      ProjectUId: 'project123',
      ClientUId: 'client456',
      FileProcessingDetailUId: 'file123',
    };
    sequelize.query.mockResolvedValue([draftRecord]);
  
    // Mock other necessary functions (if any)
    const parseFilePath = jest.fn().mockReturnValue({ container: 'test-container', blobPath: 'test/path' });
    const addUIDToCsvData = jest.fn().mockReturnValue([{ key1: 'value1', UID: 'file123' }]);
    const sanitizeCsvData = jest.fn().mockReturnValue([{ key1: 'value1', UID: 'file123' }]);
    const validateDataV2 = jest.fn().mockResolvedValue({
      validationPassedRecords: [{ key1: 'value1' }],
      validationFailedRecords: [{ key2: 'value2' }],
    });
    const transformData = jest.fn().mockReturnValue([{ key1: 'value1' }]);
    const insertChangeImpactIntermediate = jest.fn().mockResolvedValue(true);
    const updateFileProcessingDetail = jest.fn().mockResolvedValue(true);
    const fetchAndUpdateSubCategoriesScores = jest.fn().mockResolvedValue(true);
  
    // Invoke the function
    await changeImpactIntermediate(context);
  
    // Assertions
    expect(context.log).toHaveBeenCalledWith("File processing started");
     
  });


});
