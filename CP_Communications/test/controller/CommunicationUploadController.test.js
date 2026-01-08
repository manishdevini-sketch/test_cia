jest.mock("mssql");

const ClientLabelMapping = require('../../model/ClientLabelMapping');
const {
  bulkUploadData,
} = require('../../controller/CommunicationUploadController');
const sequelize = require('../../config/database');
const { getBlockBlobClient } = require('../../utils/blob-client');
const { API_ROLES } = require('@cp/common')
const {
  invalidateSHTableCache,
} = require('../../utils/invalidate-sh-table-cache');
const { redis } = require('../../redis');
const  {getRequest,  executeQuery}  = require("../../config/mssqldatabase");


jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
    },
    define: jest.fn(),
  };
});

jest.mock("../../config/mssqldatabase", () => ({
  executeQuery: jest.fn(),
  // query: jest.fn().mockResolvedValue({ recordsets: [[]] }), 
  getRequest: jest.fn().mockImplementation(() => ({
    input: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({
      recordsets: [[
        { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', Title: 'valid record' }, 
        { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFC', Title: 'valid record' }
      ]]
    }),
    query: jest.fn().mockResolvedValue({ recordsets: [[]] }), 

  }))
}));

jest.mock('xlsx-populate', () => ({
  ...jest.requireActual('xlsx-populate'),
  fromDataAsync: jest.fn(() => ({
    outputAsync: jest.fn().mockResolvedValue([]),
    sheet: jest.fn(() => ({
      cell: jest.fn(() => ({
        value: jest.fn(() => {
          return 'Mocked Cell Value';
        }),
      })),
    })),
  })),
}));

jest.mock('../../utils/blob-client', () => ({
  ...jest.requireActual('../../utils/blob-client'),
  getBlockBlobClient: jest.fn(() => ({
    getBlockBlobClient: jest.fn().mockReturnThis(),
    getContainerClient: jest.fn().mockReturnThis(),
    uploadData: jest.fn().mockReturnThis(),
    beginCopyFromURL: jest.fn(() => ({
      pollUntilDone: jest.fn(),
      operation: { state: { isCompleted: true } },
    })),
    delete: jest.fn().mockResolvedValue(),
    downloadToBuffer: jest
      .fn()
      .mockResolvedValue(
        'ID,Title,Description,Status,Channel / Medium,Content / Event Types,Level 1,Level 2,Level 3,Level 4,Persona,Workstreams,Start Date,End Date,Priority,Locations Level 1,Locations Level 2,Locations Level 3,Change Impacts,Frequency,Owner,Approver,Sender / Organizer,Requires Legal Point of Contact,Internal or External,Languages,Content Sources\n,Testing1,Test,In Progress,Email,Article,Operations,,,Operations - Senior Managers (SMs)|Operations - Managing Directors (MDs)|new2 Level04|new1 Level04|Demo_Level04,P1,,2000-07-12T16:00:00.000Z,2005-07-12T16:00:00.000Z,No,,,,,,Owner,Approver,Sender,,,,Constan',
      ),
    download: jest.fn().mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
  })),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>',
    ),
}));

jest.mock('../../model/ClientLabelMapping', () => ({
  findAll: jest.fn(),
}));

jest.mock('../../utils/invalidate-sh-table-cache')

const mockContext = {
  roles: [API_ROLES.EnterpriseAdminEditor],
  userInfoUId: 'myUserId',
  log: {
    error: jest.fn(),
    info: jest.fn(),
  },
}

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
    ]);
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ');
      if (data.includes('[usp_commsbulkupload]')) {
        return [[{ success: 'success' }]];
      } else
        return [
          [
            {
              ID: '00000000-0000-0000-0000-000000000000',
              Title: 'Test',
              StartDate: '07/13/2000',
            },
          ],
        ];
    });
    executeQuery.mockResolvedValue([
      { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', Title: 'active' }, 
      { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFC', Title: 'active2' }
    ]);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('success scenario', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    );
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
//    expect(result.errorFileName).toEqual(null)
//    expect(result.message).toEqual('Success')
//    expect(invalidateSHTableCache).toHaveBeenCalled()
//    expect(redis.del).toHaveBeenCalled()
  });

  it('update success scenario', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');

  });

    it('Negative scenario- Invalid data ', async () => {
    getBlockBlobClient.mockReturnValue({
      getBlockBlobClient: jest.fn().mockReturnThis(),
      getContainerClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Description,Status,Channel / Medium,Content / Event Types,Level 1,Level 2,Level 3,Level 4,Persona,Workstreams,Start Date,End Date,Priority,Locations Level 1,Locations Level 2,Locations Level 3,Change Impacts,Frequency,Owner,Approver,Sender / Organizer,Requires Legal Point of Contact,Internal or External,Languages,Content Sources\n,Testing,Test,In Progress,Email,Article,Operations,,,Operations - Senior Managers (SMs)|Operations - Managing Directors (MDs)|new2 Level04|new1 Level04|Demo_Level04,P1,,07/13/2000,07/13/2005,No,,,,,,,,Sender,,,,',
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    });

    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
    expect(invalidateSHTableCache).not.toHaveBeenCalled();
    expect(redis.del).not.toHaveBeenCalled();
  });

  it('Negative scenario- file upload failed ', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it('Negative scenario- Not Unique title and start date ', async () => {
    sequelize.query.mockImplementationOnce(() => {
      return [
        [
          {
            ID: '00000000-0000-0000-0000-000000000000',
            Title: 'Test',
            StartDate: '07/13/2000',
          },
        ],
      ];
    });
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it('Negative scenario- No labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([]);
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      ),
    ).rejects.toThrow(Error);
  });

  it('Negative scenario- Missing labels ', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
    ]);
    await expect(
      bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
      ),
    ).rejects.toThrow(Error);
  });

  it('Negative scenario- EndDate greater than check', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it('Negative scenario- Invalid EndDate', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it('Negative scenario- Owner field validation for single data', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it('Negative scenario- Owner field validation for multiple data', async () => {
    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it("Negative scenario- Invalid data with ';' ", async () => {
    getBlockBlobClient.mockReturnValue({
      getBlockBlobClient: jest.fn().mockReturnThis(),
      getContainerClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Description,Status,Channel / Medium,Content / Event Types,Level 1,Level 2,Level 3,Level 4,Persona,Workstreams,Start Date,End Date,Priority,Locations Level 1,Locations Level 2,Locations Level 3,Change Impacts,Frequency,Owner,Approver,Sender / Organizer,Requires Legal Point of Contact,Internal or External,Languages,Content Sources\n,Testing incorrect 😀,Test incorrect 😀,In Progress,Email,Article,Operations,,,Operations - Senior Managers (SMs)|Operations - Managing Directors (MDs)|new2 Level04|new1 Level04|Demo_Level04,P1,,07/13/2000,07/13/2005,No,,,,,,,,Sender incorrect 😀,,,,😀'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    });

    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

  it('Negative scenario- Invalid data with number ', async () => {
    getBlockBlobClient.mockReturnValue({
      getBlockBlobClient: jest.fn().mockReturnThis(),
      getContainerClient: jest.fn().mockReturnThis(),
      uploadData: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'ID,Title,Description,Status,Channel / Medium,Content / Event Types,Level 1,Level 2,Level 3,Level 4,Persona,Workstreams,Start Date,End Date,Priority,Locations Level 1,Locations Level 2,Locations Level 3,Change Impacts,Frequency,Owner,Approver,Sender / Organizer,Requires Legal Point of Contact,Internal or External,Languages,Content Sources\n,😀,😀,In Progress,Email,Article,Operations,,,Operations - Senior Managers (SMs)|Operations - Managing Directors (MDs)|new2 Level04|new1 Level04|Demo_Level04,P1,,07/13/2000,07/13/2005,No,,,,,,😀,😀,😀,,,,😀'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    });

    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }],
    );
    expect(result).toHaveProperty('errorFileName');
    expect(result).toHaveProperty('message');
    expect(result.message).toEqual('Failed');
  });

});
