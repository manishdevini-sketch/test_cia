jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize")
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
const { getProjectDetails } = require("../../controller/ProgramProjectController");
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


describe("ProgramProject Controller - getProjectDetails", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return getProjectDetails", async () => {
    const mockResult = [
      [{
          Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":0}]',
          data:'[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":0}]'
      }]
  ];
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await getProjectDetails('6F5DABBA');
    //Assert Check
    expect(res).toHaveProperty("ProjectId");
  });

  it("should return getProjectDetails - Code 1(No project exists)", async () => {
    const mockResult = [
      [{
          Output_JSON: '[{"OutputCode":1}]'
      }]
  ];
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getProjectDetails()).rejects.toThrow(Error);
  });
  it("Catch Block Error Handling for getProjectDetails", async () => {
    const mockError = [[{ERROR: "Generic Error"}]]
    sequelize.query.mockResolvedValue(mockError);
    await expect(getProjectDetails()).rejects.toThrow(Error);
  });
  it("Catch Block Error Handling for getProjectDetails", async () => {
    const mockError = new Error("Internal error occurred");
    sequelize.query.mockRejectedValue(mockError);
    await expect(getProjectDetails()).rejects.toThrow(Error);
  });
});
