const {CustomError,InternalError, InvalidParamError} = require('@cp/common')
const sequelize = require("../../config/mockSequelize");
const { createProgram, updateProgram } = require("../../controller/ProgramController");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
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

describe("ProgramController ", () => {
  let reqBody
  let context
  beforeEach(() => {
    context = {
      log: jest.fn(), log: { error: jest.fn() }, done: jest.fn(), res: { status: {}, body: {} },
      bindingData: {}, req: { params: {}, query: {}, headers: {} }
    };
    reqBody = '{"title":"string12311151212165","description":"string\\nstring12343\\tgen","sponsor":"string ","leads":"string;","programType":"Platform Based Implementation - SAP","status":"Draft","phases":[{"name":"string","startDate":"2024-06-26","endDate":"2025-06-26","milestones":[{"name":"string","eventDate":"2024-06-28"}]}],"createdBy":"AE9B68B1-FE0C-4202-897D-1F072D59AEAF","clientUId":"11ECAE4D-FDD3-46C9-8A2E-73671E100CFE"}';

  })
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario - createProgram", async () => {
    const mockResult = [
      [{
        Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]'
      }]
    ];

    sequelize.query.mockResolvedValue(mockResult);
    const result = await createProgram(reqBody);
    expect(result[0].ProjectId).toEqual('wewe-vfnrv-t9vg344');
  });

  it("Error scenario - createProgram", async () => {
    const mockResult = ["ERROR"];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(createProgram(reqBody)).rejects.toThrow(Error);
  });

  it("Error scenario - Custom Error updateProgram", async () => {
    const mockResult = [
      [
        {
          Error: JSON.stringify([{ status: 422, message: 'custom error' }])
        }  
      ]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(CustomError);
  });


  it("Error scenario - Custom Error createProgram", async () => {
    const mockResult = [
      [
        {
          error: JSON.stringify([{ status: 422, message: 'custom error' }])
        }  
      ]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(createProgram(reqBody)).rejects.toThrow(CustomError);
  });

  it("success scenario - updateProgram", async () => {
    const mockResult = [
      [{
        Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]'
      }]
    ];

    sequelize.query.mockResolvedValue(mockResult);
    const result = await updateProgram(reqBody);
    expect(result[0].ProjectId).toEqual('wewe-vfnrv-t9vg344');
  });

  it("Error scenario - Duplicate title updateProgram", async () => {
    const mockResult = [
      [{
        Error: '[{"message":"Program title already exists", "status": 409}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(CustomError);
  });

  it("Error scenario - InternalError Error updateProgram", async () => {
    const mockResult = [
      [
        {
          Error: JSON.stringify([{ status: 500, message: 'custom error' }])
        }  
      ]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(InternalError);
  });

  it("Error scenario - Duplicate phase updateProgram", async () => {
    const mockResult = [
      [{
        Error: '[{"message":"Phase desc already exists", "status": 409}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(CustomError);
  });

  it("Error scenario - Duplicate milestone updateProgram", async () => {
    const mockResult = [
      [{
        Error: '[{"message":"Milestone already exists", "status": 409}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(CustomError);
  });

  it("Error scenario - updateProgram", async () => {
    const mockResult = ["ERROR"];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(Error);
  });

  it("Error scenario - Custom Error updateProgram", async () => {
    const mockResult = [
      [{
        Error: '[{"message":"Something went wrong.", "status": 409}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(Error);
  });

  it("Error scenario - InvalidParamError createProgram", async () => {
    const mockResult = [
      [{
        error: '[{"message":"Something went wrong.", "status": 409}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(createProgram(reqBody)).rejects.toThrow(CustomError);
  });

  it("Error scenario - InternalError createProgram", async () => {
    const mockResult = [
      [{
        error: '[{"message":"Something went wrong.", "status": 500}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(createProgram(reqBody)).rejects.toThrow(InternalError);
  });

  it("Error scenario - Invalid phaseid updateProgram", async () => {
    const mockResult = [
      [{
        Error: '[{"message":"Phase Id is not valid", "status": 422}]'
      }]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(updateProgram(reqBody)).rejects.toThrow(CustomError);
  });
});
