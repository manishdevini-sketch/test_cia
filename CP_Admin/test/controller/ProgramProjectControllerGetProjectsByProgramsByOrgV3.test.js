jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize")
const {API_ROLES} = require('@cp/common');
jest.mock('../../config/mockSequelize', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw'
    }
  };
});
const { getProgramsByOrgV3 } = require("../../controller/ProgramProjectController");
jest.mock("../../model/ChangeImpact", () => ({
  ChangeImpact: jest.fn(),
}));
jest.mock("../../model/Communications", () => ({
  Communication: jest.fn(),
}));
jest.mock("../../model/db_associations/Program.model", () => ({
  ProgramDB: jest.fn(),
}));
jest.mock("../../model/db_associations/ProjectStakeholderGroupMap.model", () => ({
  ProjectStakeholderGroupMapDB: jest.fn(),
}));
jest.mock("../../model/db_associations/Project.model", () => ({
  ProjectDB: jest.fn(),
}));
jest.mock("../../model/db_associations/StakeholderGroup.model", () => ({
  StakeholderGroupDB: jest.fn(),
}));
const mockContext = {
    roles: [
        API_ROLES.EnterpriseAdminEditor
    ],
    userInfoUId: 'myUserId',
}

describe("ProgramProject Controller - getProgramsByOrgV3", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return getProgramsByOrgV3 - Empty response", async () => {
    const mockResult = [
      []
    ]
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await getProgramsByOrgV3('6F5DABBA', mockContext);
    //Assert Check
    expect(res).toEqual(null);
  });

  it("should return getProgramsByOrgV3 - Program list of Org", async () => {
    const mockResult = [
      [
        {
          dataValues: [
            {
              "id": "80FD7711-654F-47BB-B061-05D0DA95F119",
              "title": "Program9May",
              "description": "testDes11",
              "modifiedOn": "2024-05-09T17:35:38.900Z",
              "createdOn": "2024-04-19T12:42:23.980Z",
              "riskLevel": null,
              "percentCompleted": 0,
              "status": "Draft",
              "ciCount": 2,
              "commsCount": 1,
              "sgCount": 1
            },
          ],
        },
      ]
    ]
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await getProgramsByOrgV3('6F5DABBA', mockContext);
    //Assert Check
    expect(res.totalRecords).toEqual(1);
  });
  it("Catch Block Error Handling for getProgramsByOrgV3", async () => {
    const mockError = [[{ERROR: "Generic Error"}]]
    sequelize.query.mockResolvedValue(mockError);
    await expect(getProgramsByOrgV3()).rejects.toThrow(Error);
  });
  it("Catch Block Error Handling for getProgramsByOrgV3", async () => {
    const mockError = new Error("Internal error occurred");
    sequelize.query.mockRejectedValue(mockError);
    await expect(getProgramsByOrgV3()).rejects.toThrow(Error);
  });
});
