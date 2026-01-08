jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const { API_ROLES } = require('@cp/common');
const { callStoredProcedureMsSQL } = require('@cp/common')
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
    callStoredProcedureMsSQL: jest.fn(),
  };
})

const {
  getOverallPerceptionForCI, getOverallPerceptionForCIV2
} = require("../../controller/OverallPerceptionForCIController");

const mockContext = {
  roles: [API_ROLES.EnterpriseAdminEditor],
  userInfoUId: 'myTestUserId'
};

describe("getOverallPerceptionForCI", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    const mockResult = [[
      {
        "changeImpactId": "7231DB52-0972-48D0-A768-105D6B701AC6",
        "stakeholderid": "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
        "PerceptionOfChange": "Positive",
        "stakeholders_impacted": "[101-500]"
      },
      {
        "changeImpactId": "7CBEAEBD-293C-4027-BDF4-271B4746360A",
        "stakeholderid": "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
        "PerceptionOfChange": "Neutral",
        "stakeholders_impacted": "0-10"
      },
      {
        "changeImpactId": "E45DDD0C-0F40-461C-A12C-590D70DCA723",
        "stakeholderid": "ABF8E074-71F6-46F4-8CEB-00133F4734C3",
        "PerceptionOfChange": "Neutral",
        "stakeholders_impacted": "TBD"
      }
    ]];

    sequelize.query.mockResolvedValue(mockResult);

    const result = await getOverallPerceptionForCI("91455f40-9b26-4705-a189-0218e6051730", "PROJECT", mockContext);
    expect(result).not.toHaveLength(0);
    expect(result[0]).toHaveProperty("ChangeImpactId");
    expect(result[0]).toHaveProperty("PerceptionOfChange");
  });
});


describe("getOverallPerceptionForCIV2", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario 1", async () => {
    const mockResult = {
      recordsets: [
        [
         {
          changeImpactId: 'E260C60C-2814-4762-A2D3-5ADA17961722',
          stakeholderid: '7D1AD623-0F40-4792-AC73-DA02AD073262',
          PerceptionOfChange: 'TBD',
          stakeholders_impacted: '[101-500]'
        }
        ]
      ],
      recordset: [
        {
          changeImpactId: 'E260C60C-2814-4762-A2D3-5ADA17961722',
          stakeholderid: '7D1AD623-0F40-4792-AC73-DA02AD073262',
          PerceptionOfChange: 'TBD',
          stakeholders_impacted: '[101-500]'
        }
      ]
      };

    callStoredProcedureMsSQL.mockResolvedValue(mockResult);

    const result = await getOverallPerceptionForCIV2("91455f40-9b26-4705-a189-0218e6051730", "PROJECT", mockContext);
    expect(result[0]).toHaveProperty("ChangeImpactId");
    
    
    }); 

  it("Success Scenario 2", async () => {
    const mockResult = {
      recordsets: [
        [
         {
          changeImpactId: 'E260C60C-2814-4762-A2D3-5ADA17961722',
          stakeholderid: '7D1AD623-0F40-4792-AC73-DA02AD073262',
          PerceptionOfChange: 'TBD',
          stakeholders_impacted: '[101-500]'
        }
        ]
      ],
      recordset: [
        {
          changeImpactId: 'E260C60C-2814-4762-A2D3-5ADA17961722',
          stakeholderid: '7D1AD623-0F40-4792-AC73-DA02AD073262',
          PerceptionOfChange: 'TBD',
          stakeholders_impacted: '[101-500]'
        }
      ]
      };
    callStoredProcedureMsSQL.mockResolvedValue(mockResult);

    const result = await getOverallPerceptionForCIV2("91455f40-9b26-4705-a189-0218e6051730", "PROJECT", mockContext);
    expect(result[0]).toHaveProperty("PerceptionOfChange");
    
  });


});