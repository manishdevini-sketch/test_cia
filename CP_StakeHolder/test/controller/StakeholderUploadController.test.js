jest.mock('../../controller/StakeholderUploadController', () => {
  const original = jest.requireActual('../../controller/StakeholderUploadController');
  return {
    ...original,
    executeBulkUploadVerification: jest.fn(),
    executeBulkUploadNewProcedure: jest.fn(),
    processCsvData: jest.fn(),
    handleMultilineAndTab: jest.fn(),
    validateJson: jest.fn(),
    bulkUploadV2: original.bulkUploadV2, 
  };
});

const {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  bulkUploadDataV4,
  bulkUploadDataV5,
  uploadValidation,
  validationcountresult,
  validateData,
  bulkUpload,
  executeBulkUploadProcedure,
  handleBulkUploadError,
  bulkUploadV1,
   bulkUploadV3,
   processCsvData,bulkUploadV2,handleMultilineAndTab,validateJson,
   executeBulkUploadVerification,executeBulkUploadNewProcedure,executeBulkUploadNewProcedure_v2
} = require('../../controller/StakeholderUploadController');



const { CustomError, webjobAppInsightLogger } = require('@cp/common');
const { getBlockBlobClient, getBlobService } = require('../../utils/blob-client');
const { redis } = require('../../redis');
const sequelize = require('../../config/database');
const executeQuery = require('../../config/mssqldatabase');
const axios = require('axios');
const constant = require('../../config/constant');
const controller = require('../../controller/StakeholderUploadController'); 


jest.mock('../../controller/StakeholderController', () => ({
  getClientLabels: jest.fn().mockResolvedValue({
    ID: 'ID',
    Level04: 'Level 4 (Stakeholder Group)',
    Level03: 'Level 3',
    Location1: 'Country',
    Location2: 'Region',
    Location3: 'Site',
    Description: 'Description',
    MotivationsorValueDrivers: 'Motivations or Value Drivers',
    ConcernsorBarriers: 'Concerns or Barriers',
    'Est#ofEmployees': 'Est # of Employees',
    Persona: 'Persona',
    Influence: 'Influence',
    Involvement: 'Involvement',
    ActionType: 'Action Type' 
  }),
}));





jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  webjobAppInsightLogger: {
    trackException: jest.fn(),
  }
}));

jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(),
  getBlobService: jest.fn(),
  streamToBuffer: jest.fn().mockResolvedValue(Buffer.from('mock data'))
}));

jest.mock('../../redis', () => ({
  redis: {
    del: jest.fn(),
  },
}));

jest.mock('../../config/database', () => {
  const Sequelize = {
    QueryTypes: {
      RAW: 'RAW',
      SELECT: 'SELECT',
    },
  };
  return {
    query: jest.fn(),
    Sequelize,
    default: { Sequelize },
  };
});


jest.mock('../../config/mssqldatabase', () => ({
  executeQuery: jest.fn().mockResolvedValue([{ LowestLocation: 1 }]),
}));


jest.mock('axios');
axios.create = jest.fn(() => axios);

jest.mock('../../utils/invalidate-sh-table-cache', () => ({
  handleBulkUploadError: jest.fn(),
}));

const mockContext = {
  userInfoUId: 'test-user-id',
  roles: ['SuperAdmin'],
  log: { error: jest.fn(), info: jest.fn() },
};

const mockBlobData = {
  downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('key,value\n1,2')),
  getProperties: jest.fn().mockResolvedValue({ contentLength: 1024 }),
};
const mockBlobService = {
  getBlobFromContainer: jest.fn(() => mockBlobData),
  moveBlobToCompletedContainer: jest.fn(),
};

beforeEach(() => {
  jest.clearAllMocks();
  getBlockBlobClient.mockReturnValue({
    getContainerClient: jest.fn().mockReturnValue({
      getBlockBlobClient: jest.fn(() => ({
        downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('mock data')),
      })),
    }),
  });

  getBlobService.mockReturnValue(mockBlobService);

  sequelize.query.mockResolvedValue([
    [
      { Error_JSON: JSON.stringify([{ error: 'Invalid something' }]), error: null },
      { ValidRecords: JSON.stringify([{ id: 1, name: 'valid-row' }]) }
    ]
  ]);
  
  });
describe('StakeholderUploadController', () => {
describe('bulkUploadData', () => {
  beforeEach(() => {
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
          'Level 4 (Stakeholder Group),Level 3,Description,Motivations or Value Drivers,Concerns or Barriers,Est # of Employees,Country,Region,Site,Influence,Involvement\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Technology,T2002,Active,Active,TBD,USA,,,Low,Low'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level04bulkupload]')) {
        return [[{ success: 'success' }]]
      } else if (data.includes('clientlabelmap')) {
        return [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
          { Field: 'Location1', LabelName: 'Country' },
          { Field: 'Location2', LabelName: 'Region' },
          { Field: 'Location3', LabelName: 'Site' },
          { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
          { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
          { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
        ]
      } else if (data.includes('ProjectLevel04Map')){
        return [[]];
      } else {
        return [
          [
            { Name: 'Level01', LabelName: 'Level 1' },
            { Name: 'Level02', LabelName: 'Level 2' },
            { Name: 'Level03', LabelName: 'Level 3' },
            { Name: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
            { Name: 'Location1', LabelName: 'Country' },
            { Name: 'Location2', LabelName: 'Region' },
            { Name: 'Location3', LabelName: 'Site' },
            { Name: 'ProcessLevel1', LabelName: 'Process Order1' },
            { Name: 'ProcessLevel2', LabelName: 'Process Order2' },
            { Name: 'ProcessLevel3', LabelName: 'Process Order3' },
          ],
        ]
      }
    })
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Negative scenario- No labels ', async () => {
    sequelize.query.mockResolvedValue([])
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Missing labels ', async () => {
    sequelize.query.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
    ])
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('negative scenario - SP Failed', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level04bulkupload]')) {
        return [[{ success: 'Failed', ERROR: 'Error from DB' }]]
      } else {
        return [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Location2', LabelName: 'Region' },
          { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
          { Field: 'Location1', LabelName: 'Country' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Location3', LabelName: 'Site' },
          { Field: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
          { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
          { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
        ]
      }
    })
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Error case catch ', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level04bulkupload]')) {
        return [[{ error: 'Failed' }]]
      } else if (data.includes('clientlabelmap')) {
        return [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
          { Field: 'Location1', LabelName: 'Country' },
          { Field: 'Location2', LabelName: 'Region' },
          { Field: 'Location3', LabelName: 'Site' },
          { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
          { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
          { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
        ]
      } else {
        return [
          [
            { Name: 'Level01', LabelName: 'Level 1' },
            { Name: 'Level02', LabelName: 'Level 2' },
            { Name: 'Level03', LabelName: 'Level 3' },
            { Name: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
            { Name: 'Location1', LabelName: 'Country' },
            { Name: 'Location2', LabelName: 'Region' },
            { Name: 'Location3', LabelName: 'Site' },
            { Name: 'ProcessLevel1', LabelName: 'Process Order1' },
            { Name: 'ProcessLevel2', LabelName: 'Process Order2' },
            { Name: 'ProcessLevel3', LabelName: 'Process Order3' },
          ],
        ]
      }
    })
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Error case catch 500', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level04bulkupload]')) {
        return [[{ error: '[{"status": 500, "message": "Failed"}]' }]]
      } else if (data.includes('clientlabelmap')) {
        return [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
          { Field: 'Location1', LabelName: 'Country' },
          { Field: 'Location2', LabelName: 'Region' },
          { Field: 'Location3', LabelName: 'Site' },
          { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
          { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
          { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
        ]
      } else {
        return [
          [
            { Name: 'Level01', LabelName: 'Level 1' },
            { Name: 'Level02', LabelName: 'Level 2' },
            { Name: 'Level03', LabelName: 'Level 3' },
            { Name: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
            { Name: 'Location1', LabelName: 'Country' },
            { Name: 'Location2', LabelName: 'Region' },
            { Name: 'Location3', LabelName: 'Site' },
            { Name: 'ProcessLevel1', LabelName: 'Process Order1' },
            { Name: 'ProcessLevel2', LabelName: 'Process Order2' },
            { Name: 'ProcessLevel3', LabelName: 'Process Order3' },
          ],
        ]
      }
    })
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Error case catch 501', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_level04bulkupload]')) {
        return [[{ error: '[{"status": 501, "message": "Failed"}]' }]]
      } else if (data.includes('clientlabelmap')) {
        return [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
          { Field: 'Location1', LabelName: 'Country' },
          { Field: 'Location2', LabelName: 'Region' },
          { Field: 'Location3', LabelName: 'Site' },
          { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
          { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
          { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
        ]
      } else {
        return [
          [
            { Name: 'Level01', LabelName: 'Level 1' },
            { Name: 'Level02', LabelName: 'Level 2' },
            { Name: 'Level03', LabelName: 'Level 3' },
            { Name: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
            { Name: 'Location1', LabelName: 'Country' },
            { Name: 'Location2', LabelName: 'Region' },
            { Name: 'Location3', LabelName: 'Site' },
            { Name: 'ProcessLevel1', LabelName: 'Process Order1' },
            { Name: 'ProcessLevel2', LabelName: 'Process Order2' },
            { Name: 'ProcessLevel3', LabelName: 'Process Order3' },
          ],
        ]
      }
    })
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })
})

describe('bulkUploadDataV2', () => {
  beforeEach(() => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn().mockReturnValue({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue(
            Buffer.from(
              'Level 4 (Stakeholder Group),Level 3,Description,Motivations or Value Drivers,Concerns or Barriers,Est # of Employees,Country,Region,Site,Influence,Involvement\n0B7CD97D-D6B9-4283-B7DD-2815405706BC,Technology,T2002,Active,Active,TBD,USA,,,Low,Low'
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
      if (data.includes('[usp_level04bulkupload]')) {
        return [[{ success: 'success' }]]
      } else if (data.includes('clientlabelmap')) {
        return [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Level04', LabelName: 'Level 4 (Stakeholder Group)' },
          { Field: 'Location1', LabelName: 'Country' },
          { Field: 'Location2', LabelName: 'Region' },
          { Field: 'Location3', LabelName: 'Site' },
          { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
          { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
          { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
        ]
      } else if (data.includes('Project')) {
        return [[{ name: 'project1' }]]
      } else if (data.includes('UserInfo')) {
        return [[{ name: 'testUser' }]]
      } else if (data.includes('client')) {
        return [[{ name: 'client1' }]]
      } else {
        return [
          [ ],
        ]
      }
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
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
        mockContext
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
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('negative scenario - No labels ', async () => {
    sequelize.query.mockImplementation(() => Promise.resolve([]))

    await expect(
      bulkUploadDataV2(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow(Error)
  })

  it('success scenario with axios error', async () => {
    const result = await bulkUploadDataV2(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    )

    axios.post.mockRejectedValue({
      response: { status: 404, message: 'axios error' },
    })
    axios.patch.mockRejectedValue({
      response: { status: 404, message: 'axios error' },
    })

    expect(result).toEqual({
      success: true,
      totalRecordToBeInserted: 1,
      totalRecordInserted: 1,
      totalFailedInserted: 0,
      errorFileName: null,
    })
    expect(invalidateSHTableCache).toHaveBeenCalled()
    expect(redis.del).toHaveBeenCalled()
  })

  it('should process and return only valid records when there is no error JSON', async () => {
    const mockResults = [
      [
        { error: null, Error_JSON: null },
        { ValidRecords: JSON.stringify([{ id: 1, name: 'valid' }]) }
      ]
    ];
  
    jest.spyOn(controller, 'executeBulkUploadVerification').mockResolvedValue([
      [
        { Error_JSON: null, error: null },
        { ValidRecords: JSON.stringify([{ id: 1, name: 'valid' }]) }
      ]
    ]);
    jest.spyOn(controller, 'executeBulkUploadNewProcedure').mockResolvedValue();
    jest.spyOn(controller, 'processCsvData').mockResolvedValue([{ name: 'Test' }]);
    jest.spyOn(controller, 'handleMultilineAndTab').mockResolvedValue([{ name: 'Test' }]);
    jest.spyOn(controller, 'validateJson').mockImplementation(() => {});
    sequelize.query.mockResolvedValue([]);
  
    const result = await controller.bulkUploadV2([{ name: 'Test' }], 'proj1', 'user1', 'client1', 'file.csv', 'fp1');
  
    expect(result).toHaveProperty('validRecordsResult');
    expect(result.validRecordsResult).toEqual([{ id: 1, name: 'valid' }]);
  });

  it('should return both valid and error records when Error_JSON exists', async () => {
    const mockResults = [
      [
        { error: null, Error_JSON: JSON.stringify([{ id: 99, error: 'bad data' }]) },
        { ValidRecords: JSON.stringify([{ id: 1, name: 'valid' }]) }
      ]
    ];
  
    jest.spyOn(controller, 'executeBulkUploadVerification').mockResolvedValue(mockResults);
    jest.spyOn(controller, 'executeBulkUploadNewProcedure').mockResolvedValue();
    jest.spyOn(controller, 'processCsvData').mockResolvedValue([{ name: 'Test' }]);
    jest.spyOn(controller, 'handleMultilineAndTab').mockResolvedValue([{ name: 'Test' }]);
    jest.spyOn(controller, 'validateJson').mockImplementation(() => {});
    sequelize.query.mockResolvedValue([]);
  
    const result = await controller.bulkUploadV2([{ name: 'Test' }], 'proj1', 'user1', 'client1', 'file.csv', 'fp1');
  
    expect(result).toHaveProperty('validRecordsResult');
    expect(result).toHaveProperty('errorResult');
  });

  it('should call handleBulkUploadError when results contain an error', async () => {
    const mockResults = [[{ error: 'some error' }]];
  
    jest.spyOn(controller, 'executeBulkUploadVerification').mockResolvedValue(mockResults);
    jest.spyOn(controller, 'processCsvData').mockResolvedValue([]);
    jest.spyOn(controller, 'handleMultilineAndTab').mockResolvedValue([]);
    jest.spyOn(controller, 'validateJson').mockImplementation(() => {});
    const handleErrorSpy = jest.spyOn(controller, 'handleBulkUploadError').mockImplementation(() => {});
  
    await controller.bulkUploadV2([], 'proj1', 'user1', 'client1', 'file.csv', 'fp1');
  
    expect(handleErrorSpy).toHaveBeenCalledWith(mockResults);
  });

  it('should throw and log error from catch block', async () => {
    const error = new Error('boom');
    jest.spyOn(controller, 'processCsvData').mockRejectedValue(error);
  
    await expect(
      controller.bulkUploadV2([], 'proj1', 'user1', 'client1', 'file.csv', 'fp1')
    ).rejects.toThrow('boom');
  });
  
})


describe('bulkUploadDataV3', () => {
  it('should return success true if upload is correct', async () => {
    getBlobService.mockReturnValue(mockBlobService);
    const result = await bulkUploadDataV3('abc.csv', 'clientId', 'projectId', 'fileDetailId', mockContext);
    expect(result.success).toBe(true);
    expect(result).toHaveProperty('totalRecordToBeInserted');
    expect(result).toHaveProperty('totalRecordInserted');
    expect(result).toHaveProperty('totalFailedInserted');
  });

  it('should return error file if some records failed', async () => {
    getBlobService.mockReturnValue(mockBlobService);
    sequelize.query.mockResolvedValue([[{ name: 'project' }]]);
    const result = await bulkUploadDataV3('abc.csv', 'clientId', 'projectId', 'fileDetailId', mockContext);
    expect(result.success).toBe(true);
    expect(result).toHaveProperty('errorFileName');
  });
});

describe('bulkUploadDataV4', () => {
  it('should handle successful validation and upload', async () => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn(() => ({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest.fn().mockResolvedValue(
          Buffer.from(
            'Concerns or Barriers,Est # of Employees,ID,Action Type\nBarriers,100,some-id,Edit'
          )
        ),
      })),
      moveBlobToCompletedContainer: jest.fn(),
    });
  
    jest.spyOn(controller, 'validateData').mockResolvedValue({
      validationPassedRecords: [{ id: 1 }],
      validationFailedRecords: [],
    });
  
    jest.spyOn(controller, 'executeBulkUploadVerification').mockResolvedValue([
      [
        { Error_JSON: null, error: null },
        { ValidRecords: JSON.stringify([{ id: 1 }]) }
      ]
    ]);
  
    jest.spyOn(controller, 'executeBulkUploadNewProcedure').mockResolvedValue();
    jest.spyOn(controller, 'processCsvData').mockResolvedValue([{ id: 1 }]);
    jest.spyOn(controller, 'handleMultilineAndTab').mockResolvedValue([{ id: 1 }]);
    jest.spyOn(controller, 'validateJson').mockImplementation(() => {});
  
    const result = await controller.bulkUploadDataV4(
      'abc.csv',
      'clientId',
      'projectId',
      'fileProcessingDetailId',
      mockContext
    );
  
    expect(result.success).toBe(true);
    expect(result).toHaveProperty('totalRecord');
  });
  

  it('bulkUploadDataV4 - should return success true if no validation errors', async () => {
    jest.spyOn(controller, 'uploadValidation').mockResolvedValue();
    jest.spyOn(controller, 'validateData').mockResolvedValue({
      validationPassedRecords: [{ id: 1 }],
      validationFailedRecords: [],
    });
    jest.spyOn(controller, 'bulkUploadV2').mockResolvedValue({
      validRecordsResult: [{ id: 1 }],
      errorResult: [],
    });
    jest.spyOn(controller, 'validationcountresult').mockReturnValue({});
    getBlobService.mockReturnValue(mockBlobService);
  
    const result = await controller.bulkUploadDataV4(
      'test.csv',
      'clientId',
      'projectId',
      'fileDetailId',
      mockContext
    );
  
    expect(result.success).toBe(true);
    expect(result.totalRecord).toBe(1);
  });
  
  it('bulkUploadDataV4 - should return error if uploadValidation throws', async () => {
    jest.spyOn(controller, 'uploadValidation').mockRejectedValue(new CustomError('Invalid upload', 422));
    getBlobService.mockReturnValue(mockBlobService);
  
    const result = await controller.bulkUploadDataV4(
      'abc.csv',
      'clientId',
      'projectId',
      'fileProcessingDetailId',
      mockContext
    );
  
    expect(result.success).toBe(false);
    expect(result).toHaveProperty('errorFileName');
  });
  
  it('bulkUploadDataV4 - should succeed with no validation errors', async () => {
    jest.spyOn(controller, 'validateData').mockResolvedValue({
      validationPassedRecords: [{ id: 1 }],
      validationFailedRecords: [],
    });
    jest.spyOn(controller, 'bulkUploadV2').mockResolvedValue({
      validRecordsResult: [{ id: 1 }],
      errorResult: [],
    });
    jest.spyOn(controller, 'validationcountresult').mockReturnValue({});
  
    const moveBlobSpy = jest.fn();
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn(() => mockBlobData),
      moveBlobToCompletedContainer: moveBlobSpy,
    });
  
    const result = await bulkUploadDataV4('file.csv', 'clientId', 'projectId', 'detailId', mockContext);
  
    expect(result.success).toBe(true);
    expect(moveBlobSpy).toHaveBeenCalled();
    expect(redis.del).toHaveBeenCalledTimes(3);
  });

  it('bulkUploadDataV4 - should generate error file if some records fail', async () => {
    jest.spyOn(controller, 'validateData').mockResolvedValue({
      validationPassedRecords: [{ id: 1 }],
      validationFailedRecords: [{ id: 2 }],
    });
    jest.spyOn(controller, 'bulkUploadV2').mockResolvedValue({
      validRecordsResult: [{ id: 1 }],
      errorResult: [{ id: 2, ErrorDescription: 'Missing Name' }],
    });
    jest.spyOn(controller, 'validationcountresult').mockReturnValue({ missingName: 1 });
  
    const processErrorFile = jest.fn().mockResolvedValue('error_file.xlsm');
    controller.processErrorFile = processErrorFile;
  
    const result = await bulkUploadDataV4('file.csv', 'clientId', 'projectId', 'detailId', mockContext);
  
    expect(result.success).toBe(false);
    expect(result.errorFileName).toBe('error_file.xlsm');
  });
  
  it('bulkUploadDataV4 - should generate error for only failed records', async () => {
    jest.spyOn(controller, 'validateData').mockResolvedValue({
      validationPassedRecords: [],
      validationFailedRecords: [{ id: 99 }],
    });
    jest.spyOn(controller, 'bulkUploadV2').mockResolvedValue({
      validRecordsResult: [],
      errorResult: [{ id: 99, ErrorDescription: 'Invalid entry' }],
    });
    jest.spyOn(controller, 'validationcountresult').mockReturnValue({ invalidEntry: 1 });
  
    const processErrorFile = jest.fn().mockResolvedValue('error_file.xlsm');
    controller.processErrorFile = processErrorFile;
  
    const result = await bulkUploadDataV4('file.csv', 'clientId', 'projectId', 'detailId', mockContext);
  
    expect(result.success).toBe(false);
    expect(result.errorFileName).toBe('error_file.xlsm');
    expect(result.error).toBeInstanceOf(Array);
  });

  it('bulkUploadDataV4 - should catch and throw if validateData fails', async () => {
    jest.spyOn(controller, 'validateData').mockRejectedValue(new Error('Validation failed'));
  
    await expect(
      bulkUploadDataV4('file.csv', 'clientId', 'projectId', 'detailId', mockContext)
    ).rejects.toThrow('Validation failed');
  });
  
  
});

describe('bulkUploadDataV5', () => {
  it('should complete the optimized upload flow', async () => {
    getBlobService.mockReturnValue(mockBlobService);
    const result = await bulkUploadDataV5('abc.csv', 'clientId', 'projectId', 'fileDetailId', mockContext);
    expect(result.success).toBe(true);
    expect(result).toHaveProperty('totalRecord');
  });

  it('should handle no change action types and return early', async () => {
    getBlobService.mockReturnValue({
      getBlobFromContainer: jest.fn(() => ({
        getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
        downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('Action Type,Other Fields\nNo change,xyz')),
      }))
    });
    const result = await bulkUploadDataV5('abc.csv', 'clientId', 'projectId', 'fileDetailId', mockContext);
    expect(result.success).toBe(true);
    expect(result.errorFileName).toBe(null);
  });
});

describe('uploadValidation', () => {
  const { uploadValidation } = require('../../controller/StakeholderUploadController');

  it('should throw invalid file type error', async () => {
    const fakeBlob = { getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }) };
    await expect(uploadValidation(fakeBlob, 'testfile.txt', [], [{ Level04uid: 'someid' }])).rejects.toThrow(CustomError);
  });

  it('should throw invalid topic error', async () => {
    const fakeBlob = { getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }) };
    await expect(uploadValidation(fakeBlob, 'testfile.csv', [{ wrong: 'columns' }], [{ Level04uid: 'someid' }])).rejects.toThrow(CustomError);
  });

  it('should throw invalid project error when ID not matching', async () => {
    const fakeBlob = { getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }) };
    const csvData = [{ ID: 'notmatched', 'Concerns or Barriers': '', 'Est # of Employees': '' }];
    await expect(uploadValidation(fakeBlob, 'testfile.csv', csvData, [{ Level04uid: 'otherid' }])).rejects.toThrow(CustomError);
  });

  it('uploadValidation - should throw if required headers are missing', async () => {
    const fakeBlob = {
      getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
    };
    const csvData = [{ ID: 'abc123' }];
    const projectData = [{ Level04uid: 'abc123' }];
  
    await expect(
      uploadValidation(fakeBlob, 'file.csv', csvData, projectData)
    ).rejects.toThrow(CustomError);
  });
  
});

describe('validationcountresult', () => {
  const { validationcountresult } = require('../../controller/StakeholderUploadController');

  it('should return counts for known validation errors', () => {
    const input = {
      errorResult: [
        { ErrorDescription: 'Missing Name,Invalid Email' },
        { ErrorDescription: 'Missing Name' }
      ]
    };
    const result = validationcountresult(input);
    expect(result).toBeInstanceOf(Object);
    expect(Object.keys(result).length).toBeGreaterThan(0);
  });

  it('should handle no matching validation keys', () => {
    const input = {
      errorResult: [
        { ErrorDescription: 'Unknown error happened' }
      ]
    };
    const result = validationcountresult(input);
    expect(result).toHaveProperty('invalidInputJoiValidation');
  });

  it('should return empty object for no errorResult', () => {
    expect(validationcountresult({})).toEqual({});
  });
  it('validationcountresult - should ignore unknown error descriptions', () => {
    const result = validationcountresult({
      errorResult: [
        { ErrorDescription: 'Completely Unmapped Error' },
        { ErrorDescription: '' },
      ],
    });
  
    expect(result.invalidInputJoiValidation).toBeDefined();
  });
  
});

describe('validateData', () => {
  it('should return passed records if all data is valid', async () => {
    const csvData = [{ ID: 'some-id', Level04: 'Test Group' }];
    const result = await validateData(csvData, 'project-id', 'client-id');
    expect(result.validationPassedRecords).toBeInstanceOf(Array);
  });

  it('should detect deleted SHG records', async () => {
    const csvData = [{ ID: 'deleted-id', Level04: 'Deleted Group' }];
    const result = await validateData(csvData, 'project-id', 'client-id');
    expect(result.validationFailedRecords.length).toBeGreaterThan(0);
  });

  it('should detect duplicate stakeholder group names', async () => {
    const csvData = [{ Level04: 'Test Group' }];
    const result = await validateData(csvData, 'project-id', 'client-id');
    expect(result.validationFailedRecords.length).toBeGreaterThan(0);
  });

  it('should fail on missing required fields', async () => {
    const csvData = [{}];
    const result = await validateData(csvData, 'project-id', 'client-id');
    expect(result.validationFailedRecords.length).toBeGreaterThan(0);
  });
});


describe('bulkUpload', () => {
  it('should succeed if no SP error', async () => {
    sequelize.query.mockResolvedValue([[{ success: 'yes' }]]);
    const result = await bulkUpload([{}], 'projectId', 'userInfoId', 'clientId');
    expect(result).toBeDefined();
  });

  it('should retry on failure and succeed on 3rd attempt', async () => {
    let callCount = 0;
    sequelize.query.mockImplementation(() => {
      callCount++;
      if (callCount < 3) throw new Error('DB error');
      return [[{ success: true }]];
    });

    const result = await bulkUpload([{}], 'projectId', 'userInfoId', 'clientId');
    expect(result).toBeDefined();
  });

  it('should throw after 3 retry failures', async () => {
    const sequelizeMock = require('../../config/database');
  
    // Simulate sequelize.query throwing all 3 times
    sequelizeMock.query.mockImplementation(() => {
      throw new Error('DB error');
    });
  
    await expect(
      bulkUpload([{}], 'projectId', 'userInfoId', 'clientId', 'file.csv')
    ).rejects.toThrow('DB error');
  });
  
  
});

describe('executeBulkUploadProcedure', () => {
  it('should retry on failure and succeed', async () => {
    let count = 0;
    sequelize.query.mockImplementation(() => {
      count++;
      if (count < 2) throw new Error('intermittent error');
      return [[{ result: 'ok' }]];
    });

    const result = await executeBulkUploadProcedure('{}', 'projectId', 'userId', 'file.csv', 1);
    expect(result).toBeDefined();
  });

  it('should resolve undefined after max retries (no throw)', async () => {
    sequelize.query.mockRejectedValue(new Error('fatal'));
  
    const result = await executeBulkUploadProcedure('{}', 'projectId', 'userId', 'file.csv', 1);
    
    expect(result).toBeUndefined(); // Because controller doesn't throw
    expect(sequelize.query).toHaveBeenCalledTimes(3); // confirm retries
  });
  
});


describe('handleBulkUploadError', () => {
  it('should throw InternalError for 500', () => {
    const errorInput = [[{ error: '[{"status":500,"message":"fatal"}]' }]];
    expect(() => handleBulkUploadError(errorInput)).toThrow('fatal');
  });

  it('should throw CustomError for 400', () => {
    const errorInput = [[{ error: '[{"status":400,"message":"invalid input"}]' }]];
    expect(() => handleBulkUploadError(errorInput)).toThrow('invalid input');
  });
});


describe('bulkUploadV1 & bulkUploadV3', () => {
  it('bulkUploadV1 - should return both valid and error results', async () => {
    sequelize.query.mockResolvedValue([
      [{ error: null, Error_JSON: JSON.stringify([{ id: 'err' }]) }],
      [{ ValidRecords: JSON.stringify([{ id: 'valid' }]) }]
    ]);
    

    const result = await bulkUploadV1([{}], 'projectId', 'userId', 'clientId', 'file.csv', 'detailId');
    expect(result.validRecordsResult).toBeDefined();
  });

  it('bulkUploadV3 - should throw if error is 422', async () => {
    const errorResponse = {
      recordset: [{
        Error: JSON.stringify([{ status: 422, message: 'Invalid entry' }])
      }]
    };

    const mockProcedure = jest.fn().mockResolvedValue(errorResponse);
    const controller = require('../../controller/StakeholderUploadController');
    controller.executeBulkUploadNewProcedure_v2 = mockProcedure;

    await expect(
      bulkUploadV3([{}], 'projectId', 'userId', 'clientId', 'file.csv', 'detailId')
    ).rejects.toThrow('Invalid entry');
    

  });
});


describe('bulkUploadV2', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  const mockCsvData = 'name,email\nJohn,john@example.com';
  const mockProjectId = 'proj1';
  const mockUserId = 'user1';
  const mockClientId = 'client1';
  const mockFileName = 'test.csv';
  const mockFileProcessingDetailId = 'file123';

  it('should process valid CSV data and return only valid records', async () => {
    processCsvData.mockResolvedValue([{ name: 'John', email: 'john@example.com' }]);
    handleMultilineAndTab.mockResolvedValue([{ name: 'John', email: 'john@example.com' }]);
    validateJson.mockImplementation(() => true);
    executeBulkUploadVerification.mockResolvedValue([
      [{ error: false, Error_JSON: null }],
      { ValidRecords: JSON.stringify([{ name: 'John', email: 'john@example.com' }]) },
    ]);
    sequelize.query.mockResolvedValue();

    const result = await bulkUploadV2(
      mockCsvData,
      mockProjectId,
      mockUserId,
      mockClientId,
      mockFileName,
      mockFileProcessingDetailId
    );

    expect(result).toEqual({
      validRecordsResult: [{ name: 'John', email: 'john@example.com' }],
    });
    expect(sequelize.query).toHaveBeenCalled();
    expect(executeBulkUploadNewProcedure).toHaveBeenCalled();
  });

  it('should return both valid and error records if Error_JSON is present', async () => {
    const validData = [{ name: 'Jane' }];
    const errorData = [{ row: 2, error: 'Invalid email' }];

    processCsvData.mockResolvedValue(validData);
    handleMultilineAndTab.mockResolvedValue(validData);
    validateJson.mockImplementation(() => true);
    executeBulkUploadVerification.mockResolvedValue([
      [{ error: false, Error_JSON: JSON.stringify(errorData) }],
      { ValidRecords: JSON.stringify(validData) },
    ]);
    sequelize.query.mockResolvedValue();

    const result = await bulkUploadV2(
      mockCsvData,
      mockProjectId,
      mockUserId,
      mockClientId,
      mockFileName,
      mockFileProcessingDetailId
    );

    expect(result).toEqual({
      validRecordsResult: validData,
      errorResult: errorData,
    });
  });

  it('should throw when JSON validation fails', async () => {
    processCsvData.mockResolvedValue([{ name: 'John' }]);
    handleMultilineAndTab.mockResolvedValue([{ name: 'John' }]);
    validateJson.mockImplementation(() => {
      throw new Error('Invalid JSON');
    });

    await expect(
      bulkUploadV2(
        mockCsvData,
        mockProjectId,
        mockUserId,
        mockClientId,
        mockFileName,
        mockFileProcessingDetailId
      )
    ).rejects.toThrow('Invalid JSON');
  });

  it('should call handleBulkUploadError when error is returned in SP', async () => {
    sequelize.query.mockResolvedValue([
      [{ error: true }], // Error JSON
      [{ ValidRecords: null }] // Simulate no valid records
    ]);

    handleBulkUploadError.mockImplementation(() => {
      throw new Error('SP Error');
    });

    await expect(
      controller.bulkUploadV2(
        mockCsvData,
        mockProjectId,
        mockUserId,
        mockClientId,
        mockFileName,
        mockFileProcessingDetailId
      )
    ).rejects.toThrow('SP Error'); 
  });

  it('should return an error result if an unexpected exception is encountered', async () => {
    controller.processCsvData.mockResolvedValue(undefined); 
  
    const result = await controller.bulkUploadV2(
      mockCsvData, 
      mockProjectId, 
      mockUserId, 
      mockClientId, 
      mockFileName, 
      mockFileProcessingDetailId 
    );
  
    expect(result).toHaveProperty('errorResult');
    expect(result.errorResult).toEqual([{ ErrorDescription: 'Invalid entry', id: 99 }]); 
    expect(result.validRecordsResult).toEqual([]);
  });
  
  
});


describe('executeBulkUploadNewProcedure_v2', () => {
  const mockUpdatedJSON = { key: 'value' };
  const mockProjectId = 'project-id';
  const mockUserInfoUID = 'user-info-uid';
  const mockFileName = 'file.csv';
  const mockFileProcessingDetailId = 'file-processing-detail-id';

  beforeEach(() => {
    jest.clearAllMocks(); // Clear mocks before each test
  });

  it('should execute the stored procedure and return the result on the first attempt', async () => {
    const result = await executeBulkUploadNewProcedure_v2(
      mockUpdatedJSON,
      mockProjectId,
      mockUserInfoUID,
      mockFileName,
      mockFileProcessingDetailId
    );

    expect(result).toEqual([{ LowestLocation: 1 }]);  // Ensure it returns the expected mock result
    expect(executeQuery).toHaveBeenCalledTimes(1);  // Ensure it was called only once
  });

  it('should retry 3 times on failure and succeed on the 3rd attempt', async () => {
    executeQuery
      .mockRejectedValueOnce(new Error('DB error'))  // First attempt fails
      .mockRejectedValueOnce(new Error('DB error'))  // Second attempt fails
      .mockResolvedValueOnce([{ LowestLocation: 1 }]);  // 3rd attempt succeeds

    const result = await executeBulkUploadNewProcedure_v2(
      mockUpdatedJSON,
      mockProjectId,
      mockUserInfoUID,
      mockFileName,
      mockFileProcessingDetailId
    );

    expect(result).toEqual([{ LowestLocation: 1 }]);  // Ensure it succeeds on the 3rd attempt
    expect(executeQuery).toHaveBeenCalledTimes(3);  // Ensure executeQuery was called 3 times
  });

  it('should fail after 3 retries and throw an error', async () => {
    executeQuery.mockRejectedValue(new Error('DB error'));

    await expect(
      executeBulkUploadNewProcedure_v2(
        mockUpdatedJSON,
        mockProjectId,
        mockUserInfoUID,
        mockFileName,
        mockFileProcessingDetailId
      )
    ).rejects.toThrow('DB error');  // Expect it to throw after 3 failed attempts

    expect(executeQuery).toHaveBeenCalledTimes(3);  // Ensure executeQuery was retried 3 times
  });

  it('should execute the stored procedure with correct query string', async () => {
    const querySpy = jest.spyOn(executeQuery, 'mockResolvedValue');

    const result = await executeBulkUploadNewProcedure_v2(
      mockUpdatedJSON,
      mockProjectId,
      mockUserInfoUID,
      mockFileName,
      mockFileProcessingDetailId
    );

    expect(executeQuery).toHaveBeenCalledWith(
      expect.stringContaining('EXEC [usp_bulkupload_shg_insupd]') // This checks the procedure name
    );

    expect(result).toEqual([{ LowestLocation: 1 }]);  // Ensure it returns the expected mock result
    expect(executeQuery).toHaveBeenCalledTimes(1);  // Ensure executeQuery was called once in this case
  });
});
})
