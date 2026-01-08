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
const { updateOrInsertClientLabelData } = require("../../controller/ClientLabelController");

describe("ProgramProject Controller - updateOrInsertClientLabelData", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {

    const body = [{ "field": 'Location3', "labelName": 'LL3'  }]
    const mockResult = [
      [{"Field":"Location3","LabelName":"LL3"}]
  ];
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await updateOrInsertClientLabelData(body, '6F5DABBA-6F5DABBA-6F5DABBA', '6F5DABBA-6F5DABBA-6F5DABBA');
    
    //Assert Check
    expect(res).toHaveProperty('location3');
    expect(res.location3).toEqual('LL3');
  });

  it("Success Scenario - undefined field", async () => {

    const body = [{ "field": 'newField', "labelName": 'newField' }]
    const mockResult = [
      [{"Field":"location3","LabelName":"Locations Level 3"}]
  ];
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await updateOrInsertClientLabelData(body, '6F5DABBA-6F5DABBA-6F5DABBA', '6F5DABBA-6F5DABBA-6F5DABBA');
    //Assert Check
    expect(res).toHaveProperty('location3');
    expect(res.location3).toEqual('Locations Level 3');
  });

  it("Negative case - updateOrInsertClientLabelData", async () => {
    const body = [{ "field": 'newField', "labelName": 'newField' }]
    const mockResult = [
      [{
        Output_JSON: '[{"OutputCode":1}]'
      }]
    ];
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateOrInsertClientLabelData(body, '6F5DABBA-6F5DABBA-6F5DABBA', '6F5DABBA-6F5DABBA-6F5DABBA')).rejects.toThrow(Error);
  });
  it("Catch Block Error Handling for updateOrInsertClientLabelData", async () => {
    const mockError = [[{ ERROR: "Generic Error" }]]
    sequelize.query.mockResolvedValue(mockError);
    await expect(updateOrInsertClientLabelData([], '6F5DABBA-6F5DABBA-6F5DABBA', '6F5DABBA-6F5DABBA-6F5DABBA')).rejects.toThrow(Error);
  });
  it("Catch Block Error Handling for updateOrInsertClientLabelData", async () => {
    const mockError = new Error("Internal error occurred");
    sequelize.query.mockRejectedValue(mockError);
    await expect(updateOrInsertClientLabelData([], '6F5DABBA-6F5DABBA-6F5DABBA', '6F5DABBA-6F5DABBA-6F5DABBA')).rejects.toThrow(Error);
  });
});
