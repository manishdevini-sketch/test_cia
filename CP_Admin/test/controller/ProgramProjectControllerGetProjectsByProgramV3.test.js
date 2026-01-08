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
const { getProjectsByProgramV3 } = require("../../controller/ProgramProjectController");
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

describe("ProgramProject Controller - getProjectsByProgramV3", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return getProjectsByProgramV3 - Empty response", async () => {
    const mockResult = [
      []
    ]
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await getProjectsByProgramV3('6F5DABBA', mockContext);
    //Assert Check
    expect(res).toEqual(null);
  });

  it("should return getProjectsByProgramV3 - Program list of Org", async () => {
    const mockResult = [
      [
        {
          dataValues: {
            ProgramId: 1,
            ProgramName: "program1",
            Projects: [
              {
                dataValues: {
                  ProjectID: 1,
                  ProjectName: "project1",
                },
              },
            ],
          },
        },
      ]
    ]
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await getProjectsByProgramV3('6F5DABBA', mockContext);
    //Assert Check
    expect(res.totalRecords).toEqual(1);
  });
  it("Catch Block Error Handling for getProjectsByProgramV3", async () => {
    const mockError = [[{ERROR: "Generic Error"}]]
    sequelize.query.mockResolvedValue(mockError);
    await expect(getProjectsByProgramV3()).rejects.toThrow(Error);
  });
  it("Catch Block Error Handling for getProjectsByProgramV3", async () => {
    const mockError = new Error("Internal error occurred");
    sequelize.query.mockRejectedValue(mockError);
    await expect(getProjectsByProgramV3()).rejects.toThrow(Error);
  });
});
