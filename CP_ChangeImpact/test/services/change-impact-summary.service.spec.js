const { getHeatmapModelDetails } = require("../../services/change-impact-summary.service");
const mssqlDB = require("../../config/mssqldatabase");
const { callStoredProcedure, callStoredProcedureMsSQL, stringify, webjobAppInsightLogger } = require("@cp/common");

// Mocking `mssqlDB.getRequest`
jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn().mockResolvedValue({
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValue({ recordset: [{ success: true }] }),
  }),
}));

// Mocking `@cp/common`
jest.mock("@cp/common", () => ({
  callStoredProcedure: jest.fn(),
  callStoredProcedureMsSQL: jest.fn(), // Ensure this is mocked
  stringify: jest.fn((error) => JSON.stringify(error)),
  webjobAppInsightLogger: {
    trackTrace: jest.fn(), // Mocking the `trackTrace` method
  },
}));

describe("getHeatmapModelDetails", () => {
  afterEach(() => {
    jest.clearAllMocks(); // Clears mock history after each test
  });

  test("should return persona heatmap details when shgLevel is 5", async () => {
    // Mock response for persona details
    callStoredProcedure.mockResolvedValue([
      [
        {
          Name: "John Doe",
          ciCount: 10,
          id: 1,
          projectId: 101,
          impact: 0.85,
          perception_of_change: "Positive",
        },
      ],
    ]);

    const params = {
      id: 123,
      level: 2,
      shgId: 456,
      shgLevel: 5, // Persona case
      context: "test-context",
      sequelize: {}, // Mock sequelize object
    };

    const result = await getHeatmapModelDetails(params);
    console.log(result,"result")
    expect(result).toEqual([
      {
        name: "John Doe",
        ciCount: 10,
        id: 1,
        projectId: 101,
        impact: 0.85, // Ensure decimal places logic is correct
        perceptionOfChange: "Positive",
      },
    ]);

    expect(callStoredProcedure).toHaveBeenCalledWith(
      "test-context",
      expect.any(Object),
      "usp_getpersonadetails_heatmapgraph",
      {
        id: 123,
        level: 2,
        personaId: 456,
      }
    );
  });

  test("should return organization heatmap details when shgLevel is not 5", async () => {
    // Mock response for organization details
    callStoredProcedure.mockResolvedValue([
      [
        {
          peopleaverage: 4.2,
          processaverage: 3.8,
          technologyaverage: 4.5,
          ciCount: 20,
          commCount: 5,
          perception_of_change: "Neutral",
          empSize: 100,
        },
      ],
    ]);

    const params = {
      id: 789,
      level: 3,
      shgId: 321,
      shgLevel: 2, // Organization case
      context: "test-context",
      sequelize: {},
    };

    const result = await getHeatmapModelDetails(params);
    console.log(result,"result123")
    expect(result).toEqual([
      {
        peopleaverage: 4.2,
        processaverage: 3.8,
        technologyaverage: 4.5,
        ciCount: 20,
        commsCount: 5,
        perceptionOfChange: "Neutral",
        employees: "[51-100]", // Ensure employee range logic is handled correctly
      },
    ]);

    expect(callStoredProcedure).toHaveBeenCalledWith(
      "test-context",
      expect.any(Object),
      "usp_getshgdetails_heatmapgraph",
      {
        id: 789,
        level: 3,
        shgId: 321,
        shgLevel: 2,
      }
    );
  });

  test("should throw an error if stored procedure fails", async () => {
    callStoredProcedure.mockRejectedValue(new Error("Database Error"));

    stringify.mockImplementation((error) => JSON.stringify({ message: error.message }));

    const params = {
      id: 101,
      level: 4,
      shgId: 222,
      shgLevel: 5,
      context: "test-context",
      sequelize: {},
    };

    await expect(getHeatmapModelDetails(params)).rejects.toThrow(
      '{funcname:getHeatmapModelDetails,message:{"message":"Database Error"}}'
    );

    expect(callStoredProcedure).toHaveBeenCalled();
  });
});
