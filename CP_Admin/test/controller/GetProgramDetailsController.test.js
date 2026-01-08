jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const {API_ROLES} = require('@cp/common');

jest.mock("../../utils/utils", () => ({
  handleMultilineAndTab: jest.fn((data, fn) => data),
}));

const { handleMultilineAndTab } = require("../../utils/utils");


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
const mockContext = {
    roles: [
        API_ROLES.EnterpriseAdminEditor
    ],
    userInfoUId: 'myUserId',
}

const { getProgramDetails } = require("../../controller/GetProgramDetailsController");

describe("GetProgramDetailsController", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario getProgramDetails", async () => {
    const mockResult = [
      [{
        phases: JSON.stringify([{ id: 1, name: "Phase 1" }]),
        ProgramId: 1,
        ProgramName: "program1"
      }]
    ];
  
    sequelize.query.mockResolvedValue(mockResult);
  
    const result = await getProgramDetails(
      "96869-vfnrv-t9vgu89-4564",
      "96869-vfnrv-t9vgu89-4564",
      "96869-vfnrv-t9vgu89-4564",
      mockContext
    );
  
    expect(result[0].ProgramId).toEqual(1);
  });
  

  it("Error scenario with getProgramDetails", async () => {
    const mockResult = [
      [{
        Error: '[{"ErrorMessage": "Internal error"}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getProgramDetails("96869-vfnrv-t9vgu89-4564", "96869-vfnrv-t9vgu89-4564", "96869-vfnrv-t9vgu89-4564", mockContext)).rejects.toThrow(Error);
  });

  it("Error scenario - Custom Error", async () => {
    const mockResult = [
      [{
        Error: '[{"ErrorMessage": "ProgramUId not found"}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getProgramDetails("96869-vfnrv-t9vgu89-4564", "96869-vfnrv-t9vgu89-4564", "96869-vfnrv-t9vgu89-4564", mockContext)).rejects.toThrow(Error);
  });

  it("Error scenario - ProgramUId not found", async () => {
    const mockResult = [
      [{
        // have to check the code because if we don't pass program we are getting error in the inital place
        Program: '[{"ProgramId": null, "ProgramName": null}]',
        phases: '[]',
        Error: '[{"ErrorMessage": "ProgramUId not found"}]'
      }]
    ];
  
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getProgramDetails("12345-abcde-67890", "12345-abcde-67890", "12345-abcde-67890", mockContext)).rejects.toThrowError("ProgramUId not found");
  });

  it("should call handleMultilineAndTab during success path", async () => {
    const mockResult = [
      [{
        phases: JSON.stringify([{ id: 1, name: "Phase 1" }]),
      }]
    ];
  
    sequelize.query.mockResolvedValue(mockResult);
  
    await getProgramDetails("prog-id", "client-id", "user-id", mockContext);
  
    expect(handleMultilineAndTab).toHaveBeenCalled();
  });

});






