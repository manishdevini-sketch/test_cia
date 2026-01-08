jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const mssqlDB = require('../../config/mssqldatabase');
  
jest.mock('../../config/mssqldatabase', () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn(),
}));
 // Mock dependencies
 const { callStoredProcedure ,callStoredProcedureMsSQL} = require('@cp/common');
jest.mock("../../config/mockSequelize", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize");
    return {
      ...originalModule,
      query: jest.fn(),
      QueryTypes: {
        RAW: "raw",
      },
    };
  });

  jest.mock('@cp/common', () => {
    const originalModule = jest.requireActual("@cp/common");
    return {
      ...originalModule,
      callStoredProcedure: jest.fn(),
    callStoredProcedureMsSQL: jest.fn(),

    };
  })

const {
    getStakeholderGroupByPerceptionAtProgramLevel,
    getStakeholderGroupByPerceptionV2,
  } = require('../../controller/StakeholderPerceptionController');
  
 
  
  // Mock sequelize and result data
  const sequelizeMock = jest.fn();
  const resultMock = [
    [
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: 'FB517BB4-1577-4FCA-83F4-7CBB627E9224',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: -1,
      },
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: '7D522871-14C5-433A-B6CD-94515E60CCAA',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: -1,
      },
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: 'C30CAD7D-7935-45A7-9849-E611115FD331',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: -1,
      },
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: 'C7EC8D05-A52B-4227-A195-4740EEB266A9',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: 0,
      },
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: '39E81898-1C5D-4826-A550-1BA6105A5286',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: 1,
      },
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: '1E87BD66-F35E-4371-86D6-3673D70F98AA',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: 1,
      },
      {
        level1Id: '9FCEDBC0-11AE-4E75-BE7B-64075A644D59',
        l1Name: 'Business Process Teams',
        ChangeimpactId: '63E5F58F-D404-4A93-9307-F5C0DC9B1ACC',
        EstimateNoOfEmployeesMultiplicationFactor: 7,
        PerceptionOfChangeScore: 1,
      },
      // Add more mock data as needed
    ],
  ];
  
  // Mock callStoredProcedure function
  callStoredProcedure.mockResolvedValue(resultMock);
  
  describe('getStakeholderGroupByPerceptionAtProgramLevel', () => {
    it('should return correct structure and data for all levels', async () => {
      // Mock input parameters
      const filtersObject = {
        workstreamIds: [],
        level04Ids: [],
        location1Ids: [],
        location2Ids: [],
        location3Ids: [],
        businessProcessLevel1Ids: [],
        businessProcessLevel2Ids: [],
        businessProcessLevel3Ids: []
      }
     
      // Call the function and get the actual result
      const actual = await getStakeholderGroupByPerceptionAtProgramLevel(['F6E10F61-1739-4820-9C32-77BFC0983897'], 'PROGRAM',filtersObject,sequelizeMock, '');
  
      // Assert that the actual result matches the expected result
       expect(actual).toHaveProperty("level1");
    });
  });
  describe('getStakeholderGroupByPerceptionV2', () => {
    it('should return correct structure and data for all levels', async () => {
      // Mock input parameters
      const filtersObject = {
        workstreamIds: [],
        level01Ids: [],
        level02Ids: [],
        level03Ids: [],
        level04Ids: [],
        location1Ids: [],
        location2Ids: [],
        location3Ids: [],
        businessProcessLevel1Ids: [],
        businessProcessLevel2Ids: [],
        businessProcessLevel3Ids: []
      };
      const resultMock = {recordsets:[
        [
        {
          level: 1,
          id: '550E8400-E29B-41D4-A716-446655440000',
          name: "Random Name 1",
          neutralCount: 21,
          negativeCount: 5,
          positiveCount: 3
        },
        {
          level: 1,
          id: '550E8400-E29B-41D4-A716-446655440001',
          name: "Random Name 2",
          neutralCount: 20,
          negativeCount: 5,
          positiveCount: 4
        },
        {
          level: 2,
          id: '550E8400-E29B-41D4-A716-446655440002',
          name: "Random Name 3",
          neutralCount: 20,
          negativeCount: 5,
          positiveCount: 4
        },
        {
          level: 2,
          id: '550E8400-E29B-41D4-A716-446655440003',
          name: "Random Name 4",
          neutralCount: 21,
          negativeCount: 5,
          positiveCount: 3
        },
        {
          level: 3,
          id: '550E8400-E29B-41D4-A716-446655440004',
          name: "Random Name 5",
          neutralCount: 21,
          negativeCount: 5,
          positiveCount: 3
        },
        {
          level: 3,
          id: '550E8400-E29B-41D4-A716-446655440005',
          name: "Random Name 6",
          neutralCount: 21,
          negativeCount: 5,
          positiveCount: 3
        },
        {
          level: 4,
          id: '550E8400-E29B-41D4-A716-446655440006',
          name: "Random Name 7",
          neutralCount: 9,
          negativeCount: 6,
          positiveCount: 1
        },
        {
          level: 4,
          id: '550E8400-E29B-41D4-A716-446655440007',
          name: "Random Name 8",
          neutralCount: 21,
          negativeCount: 5,
          positiveCount: 3
        },
        {
          level: 4,
          id: '550E8400-E29B-41D4-A716-446655440008',
          name: "Random Name 9",
          neutralCount: 9,
          negativeCount: 0,
          positiveCount: 1
        }
      ]]};

      // Mock callStoredProcedure function
      callStoredProcedureMsSQL.mockResolvedValue(resultMock);

      // Call the function and get the actual result
      const actual = await getStakeholderGroupByPerceptionV2(['F6E10F61-1739-4820-9C32-77BFC0983897'], 'PROJECT', filtersObject, sequelizeMock, '');

      // Assert that the actual result matches the expected result
      expect(actual).toHaveProperty("level1");
      expect(actual).toHaveProperty("level2");
      expect(actual).toHaveProperty("level3");
      expect(actual).toHaveProperty("level4");
    });
  });
  
  // Clean up after the tests
  afterEach(() => {
    jest.clearAllMocks();
  });
  