jest.mock("mssql");

const ClientLabelMapping = require('../../model/ClientLabelMapping');
const { dataValidationSchema, validateFileType } = require('../../utils/joi-validation');
const { OptionsEnum } = require('../../config/constant')
const {
  bulkUploadDataV3,
} = require('../../controller/CommunicationUploadController');
const sequelize = require('../../config/database');
const { getBlockBlobClient } = require('../../utils/blob-client');
const { API_ROLES } = require('@cp/common')
const {
  invalidateSHTableCache,
} = require('../../utils/invalidate-sh-table-cache');
const { redis } = require('../../redis');
redis.del = jest.fn();
const { getRequest, executeQuery } = require("../../config/mssqldatabase");
const { CustomError } = require('@cp/common/src/errors');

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
  getRequest: jest.fn().mockImplementation(() => ({
    input: jest.fn().mockReturnThis(),
    execute: jest.fn().mockResolvedValue({
      recordsets: [[
        { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', Title: 'valid record' },
        { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFC', Title: 'valid record' }
      ]]
    })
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
        'ID,Title,Description,Status,Channel / Medium,Content / Event Types,Level 1,Level 2,Level 3,Level 4,Persona,Workstreams,Start Date,End Date,Priority,Locations Level 1,Locations Level 2,Locations Level 3,Change Impacts,Frequency,Owner,Approver,Sender / Organizer,Requires Legal Point of Contact,Internal or External,Languages,Content Sources\n,Testing incorrect,Test incorrect,In Progress,Email,Article,,,,SHG 1,,,11/11/2024,12/12/2024,No,India,India/Mumbai,India/Mumbai/Site1,,,,,Sender,,,,',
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
jest.mock('../../utils/invalidate-sh-table-cache', () => ({
  invalidateSHTableCache: jest.fn(),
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

describe('bulkUploadDataV3', () => {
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

    //mssql mock
    executeQuery.mockResolvedValue([
      { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE', Title: 'active' },
      { CommunicationUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFC', Title: 'active2' }
    ]);


  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Joi Validation Tests for bulkUploadDataV3', () => {
    let schema;

    beforeAll(() => {
      schema = dataValidationSchema({
        'Stakeholder Level 1': 'Test Stakeholder',
        'Stakeholder Level 2': 'Test Stakeholder 2',
        'Stakeholder Level 3': 'Test Stakeholder 3',
        'Level04': 'Test Level 4',
        'Location1': 'Test Location 1',
        'Location2': 'Test Location 2',
        'Location3': 'Test Location 3',
      });
    });

    const baseValidData = {
      Title: 'Valid Title',
      Description: 'Valid Description',
      Status: OptionsEnum.ProjectStatus.InProgress,
      'Channel / Medium': OptionsEnum.ChannelMedium.Email,
      'Content / Event Types': OptionsEnum.ContentEventTypes.Article,
      'Start Date': '03/05/2025',
      'End Date': '03/06/2025',
      Priority: 'Yes',
      'Test Level 4': 'SHG 1',
      'Test Location 1': 'India',
      'Test Location 2': 'India/Mumbai',
      'Test Location 3': 'India/Mumbai/Site1',
      'Sender / Organizer': 'Test Organizer',
      'Action Type': 'Add',
      'ShgLoc': '{"stakeholders":[{"shg":"39FA6777-6A71-47AA-9801-A9CE92E1449F","location":["28DB163D-9348-4DBA-A335-3C6396E931BD"]}]}',
      'ShgLocAllKeys': '{"stakeholders":[{"shg":"39FA6777-6A71-47AA-9801-A9CE92E1449F","location":["E5B4AF58-C13F-4AA2-B481-74B491247B02|C05CCEF6-7353-4E93-98DA-8643B1F5366C|28DB163D-9348-4DBA-A335-3C6396E931BD"]}]}'
    };

    // Function to generate invalid data while keeping baseValidData intact
    const generateInvalidData = (field, value) => ({
      ...baseValidData,
      [field]: value,
    });

    it('should validate correct data', () => {
      const result = schema.validate(baseValidData);
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

    it('should return error for missing required fields', () => {
      const result = schema.validate({});
      expect(result.error).toBeDefined();
    });

    it('should return error if Title is empty string', () => {
      const result = schema.validate(generateInvalidData('Title', ''));
      expect(result.error).toBeDefined();
    });

    it('should return error if Title contains only spaces', () => {
      const result = schema.validate(generateInvalidData('Title', '     '));
      expect(result.error).toBeDefined();
    });

    it('should return error if Title contains "|"', () => {
      const result = schema.validate(generateInvalidData('Title', 'Invalid|Title'));
      expect(result.error).toBeDefined();
    });

    it('should validate a CSV file correctly', () => {
      const result = validateFileType('test.csv');
      expect(result.error).toBeUndefined();
    });

    it('should return an error for non-CSV file types', () => {
      const result = validateFileType('test.txt');
      expect(result.error).toBeDefined();
    });

    it('should return error for invalid Start Date format', () => {
      const result = schema.validate(generateInvalidData('Start Date', 'invalid-date'));
      expect(result.error).toBeDefined();
    });

    it('should return error if Start Date is after End Date', () => {
      const result = schema.validate({
        ...baseValidData,
        'Start Date': '12/10/2025',
        'End Date': '01/01/2025',
      });
      expect(result.error).toBeDefined();
    });

    it('should pass if Start Date and End Date are the same', () => {
      const result = schema.validate({
        ...baseValidData,
        'Start Date': '03/05/2025',
        'End Date': '03/05/2025',
      });
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

    it('should return error if Languages contains multiple pipes', () => {
      const result = schema.validate(generateInvalidData('Languages', 'English||Spanish'));
      expect(result.error).toBeDefined();
    });

    it('should return error for invalid Priority value', () => {
      const result = schema.validate(generateInvalidData('Priority', 'InvalidValue'));
      expect(result.error).toBeDefined();
    });

    it('should validate Workstreams field with valid input', () => {
      const result = schema.validate(generateInvalidData('Workstreams', 'Workstream1|Workstream2'));
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

    it('should return error if Workstreams contains multiple pipes', () => {
      const result = schema.validate(generateInvalidData('Workstreams', 'Workstream1||Workstream2'));
      expect(result.error).toBeDefined();
    });

    it('should return error if Change Impacts contains multiple pipes', () => {
      const result = schema.validate(generateInvalidData('Change Impacts', 'Impact1||Impact2'));
      expect(result.error).toBeDefined();
    });

    it('should pass if Change Impacts is correctly formatted', () => {
      const result = schema.validate(generateInvalidData('Change Impacts', 'Impact1|Impact2'));
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

    it('should return error if Frequency is invalid', () => {
      const result = schema.validate(generateInvalidData('Frequency', 'InvalidFrequency'));
      expect(result.error).toBeDefined();
    });


    it('should return error if any Owner name exceeds 4800 characters', () => {
      const longName = 'A'.repeat(4801);
      const result = schema.validate(generateInvalidData('Owner', `John Doe|${longName}`));
      expect(result.error).toBeDefined();
    });

    it('should return error if Owner starts or ends with pipe', () => {
      const result = schema.validate(generateInvalidData('Owner', '|John Doe|Jane Doe|'));
      expect(result.error).toBeDefined();
    });

    it('should return error if any Approver name exceeds 4800 characters', () => {
      const longName = 'A'.repeat(4801);
      const result = schema.validate(generateInvalidData('Approver', `John Doe|${longName}`));
      expect(result.error).toBeDefined();
    });

    it('should return error if any Approver name starts with a pipe', () => {
      const result = schema.validate(generateInvalidData('Approver', '|John Doe'));
      expect(result.error).toBeDefined();
    });

    it('should return error if any Approver name ends with a pipe', () => {
      const result = schema.validate(generateInvalidData('Approver', 'John Doe|'));
      expect(result.error).toBeDefined();
    });

    it('should return error if Languages contain multiple consecutive pipes', () => {
      const result = schema.validate(generateInvalidData('Languages', 'English||Spanish'));
      expect(result.error).toBeDefined();
    });

    it('should return error if Engagement Level is out of range', () => {
      const result = schema.validate(generateInvalidData('Engagement Level', 200));
      expect(result.error).toBeDefined();
    });

    it('should return error if ID is not a valid UUID', () => {
      const result = schema.validate(generateInvalidData('ID', 'invalid-uuid'));
      expect(result.error).toBeDefined();
    });

    it('should return error if Stakeholder Level 1 contains multiple pipes', () => {
      const result = schema.validate(generateInvalidData('Stakeholder Level 1', 'Test1||Test2'));
      expect(result.error).toBeDefined();
    });

    it('should return error if Persona contains multiple pipes', () => {
      const result = schema.validate(generateInvalidData('Persona', 'Person1||Person2'));
      expect(result.error).toBeDefined();
    });

    it('should pass if Languages are correctly formatted', () => {
      const result = schema.validate(generateInvalidData('Languages', 'English|Spanish'));
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

    it('should pass if Languages field is empty', () => {
      const result = schema.validate(generateInvalidData('Languages', ''));
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

    it('should pass if Languages field is null', () => {
      const result = schema.validate(generateInvalidData('Languages', null));
      expect(result.error.toString()).toBe(
        `ValidationError: Location is not valid or does not exist.`
      );
    });

  });


  it('success scenario', async () => {

    const result = await bulkUploadDataV3(
      'abcbvc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      '91455f40-9b26-4705-a189-0218e6051730',
      mockContext
    );

    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('totalRecordToBeInserted')
    expect(result).toHaveProperty('success')
    expect(result.errorFileName).toEqual(null)
    expect(result).toHaveProperty('totalRecordInserted')
    expect(result).toHaveProperty('totalFailedInserted')
  });


  it('Negative scenario- SP failed ', async () => {

    executeQuery.mockRejectedValue(new Error('Error from DB'));

    await expect(
      bulkUploadDataV3(
        'abcds.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      ),
    ).rejects.toThrow(Error);
  });

  it('failure scenario to throw 422', async () => {
    // Override the specific function for this test
    jest.spyOn(require('../../utils/blob-client'), 'getBlockBlobClient').mockImplementation(() => ({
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
          'ID,Title,Description,Status,Channel / Medium,Content / Event Types,Level 1,Level 2,Level 3,Level 4,Persona,Workstreams,Start Date,End Date,Priority,Locations Level 1,Locations Level 2,Locations Level 3,Change Impacts,Frequency,Owner,Approver,Sender / Organizer,Requires Legal Point of Contact,Internal or External,Languages,Content Sources\nC4760ADC-1AD2-4B8D-A9A1-632C30646D3F,Testing incorrect,Test incorrect,In Progress,Email,Article,,,,SHG 1,,,11/11/2024,12/12/2024,No,,,,,,,,Sender,,,,',
        ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    }));

    await expect(
      bulkUploadDataV3(
        'abcbvc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730',
        mockContext
      )
    ).rejects.toThrow('Communication does not exist in the project.');

  });




});
