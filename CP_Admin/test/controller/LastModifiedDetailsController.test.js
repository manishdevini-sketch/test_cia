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
const { lastModifiedDetails } = require("../../controller/LastModifiedDetailsController");

describe("LastModifiedDetailsController Controller - lastModifiedDetails", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {

    const mockResult = [
      [
        {
            "type": "Organization",
            "fileName": "Organization-CSV-Exported-File__29-Apr-2024_19-10-47.csv",
            "lastModifiedBy": "T240686.01.EE",
            "lastModifiedOn": "2024-04-29T13:41:56.527Z",
            "status": "SUCCESS",
            "transactionType": "Upload"
        },
        {
            "type": "Organization",
            "fileName": null,
            "lastModifiedBy": "Sharadhi",
            "lastModifiedOn": "2024-04-30T05:39:11.313Z",
            "status": "SUCCESS",
            "transactionType": "Download"
        }
    ]
  ];
    // Mocking the sequelize.query method
    sequelize.query.mockResolvedValue(mockResult);
    const res = await lastModifiedDetails('CHANGEIMPACT');
    //Assert Check
    expect(res[0]).toHaveProperty('type');
    expect(res[0]).toHaveProperty('status');
    
  });

  it("Success Scenario for null", async () => {
    const mockResultNull = [[]];
    // Mocking the sequelize.query method type, projectId, clientId
    sequelize.query.mockResolvedValue(mockResultNull);
    const res = await lastModifiedDetails('CHANGEIMPACT');
    //Assert Check
    expect(res).toEqual(null);
    
  });

  it("Catch Block Error Handling for LastModifiedDetailsController", async () => {
    sequelize.query.mockResolvedValue(()=>{
        throw new Error
    });
    await expect(lastModifiedDetails('CHANGEIMPACT')).rejects.toThrow(Error);
  });

});
