jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn().mockResolvedValue({}),
  executeQuery: jest.fn().mockResolvedValue([]),
}));
const sequelize = require("../../config/mockSequelize");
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

const { CustomError,InternalError } = require("@cp/common");

const {
    updateCITableV2,
} = require("../../controller/ChangeImpactsTableController");

describe("updateCITableV2", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockqueryResult = [
    [
      {
        "Output_JSON":"[{\"changeImpactUId\":\"AC7CAC8E-0EB5-4584-B49F-36B483A57273\",\"title\":\"abc\",\"summary\":\"This is a sample summary of the project_18dec.\",\"currentState\":\"This is the current state of the project_18dec.\",\"futureState\":\"This is the expected future state of the project_18dec.\",\"creator\":\"Nidhi Jawa\",\"owner\":\"Nidhi Jawa\",\"startDate\":\"2024-08-20\",\"endDate\":\"2024-09-01\",\"degreeOfImpactPeople\":\"Medium\",\"degreeOfImpactProcess\":\"Medium\",\"degreeOfImpactTechnology\":\"Medium\",\"riskLevel\":\"Low\",\"riskLikelihood\":\"Low\",\"stakeholders\":\[{\"stakeholderGroup\":\"Journey & Change management - (Receiving Entity, Existing)\",\"stakeholderUId\":\"6EEB7DD9-37C9-4F68-8369-0B2839098DBC\",\"PerceptionOfChange\":\"Positive\"}]\,\"location1\":\[{\"location1uid\":\"16DDFF97-17CB-4D1C-B640-87EB1AB23AB2\",\"locationLevel1Name\":\"India\"}]\,\"location2\":\[{\"location2UId\":\"4D351164-3437-4FDB-BCD0-26196BE9B004\",\"locationLevel2Name\":\"TamilNadu\"}]\,\"location3\":\[{\"location3UId\":\"9F449965-1E2E-4630-B05D-651B3B8D901F\",\"locationLevel3Name\":\"Madurai\"}]\,\"businessHierarchyLevel1\":\[{\"businessProcessHierarchyUId\":\"A1AA170A-CCD9-481F-AAFE-AF7AA003CD6D\",\"businessProcessHierarchyName\":\"Demo_bph1\"},{\"businessProcessHierarchyUId\":\"F804E7C8-E556-476D-A4EA-0F9F0B0418CD\",\"businessProcessHierarchyName\":\"MicsBPH1\"}]\,\"businessHierarchyLevel2\":\[{\"businessProcessHierarchyUId\":\"21D3D178-C135-4607-A02B-FF397A763DAA\",\"businessProcessHierarchyName\":\"MicsBPH2\"},{\"businessProcessHierarchyUId\":\"9D03C780-6BC1-4780-ADBA-D7379E857AE0\",\"businessProcessHierarchyName\":\"Demo_bph2\"}]\,\"businessHierarchyLevel3\":\[{\"businessProcessHierarchyUId\":\"80DBAF6C-993A-4F83-93FD-126AEE8F2735\",\"businessProcessHierarchyName\":\"MicsBPH3\"},{\"businessProcessHierarchyUId\":\"CC5FD94B-4CE8-4C91-8914-A02DE922A864\",\"businessProcessHierarchyName\":\"Demo_bph3\"}]\,\"projectDependancies\":\[{\"projectUId\":\"A6D9F80F-5D83-48D7-8549-5A4C741BECEA\",\"projectName\":\"Digital Collaboration Hub Project\"}]\,\"OutputCode\":1}]"

      }
    ]
  ]
  const inputJson={title: "abc", projectDependenciesUIds:[]}

  it("success scenario", async () => {
   
    sequelize.query.mockResolvedValue(mockqueryResult);
    const result =  await updateCITableV2(inputJson,"BFB0E522-BDD3-4264-B9B5-0E031D43A31B","91455f40-9b26-4705-a189-0218e6051730");
    expect([result]).not.toHaveLength(0);
   
  });

  it("Custom error handling", async () => {
    const mockresult=[
        [
          { "error": "[{\"status\":400, \"message\":\"Internal error\"}]",
          }
        ]
      ]
    sequelize.query.mockResolvedValue((mockresult));
    await expect(
        updateCITableV2(inputJson,"BFB0E522-BDD3-4264-B9B5-0E031D43A31B","91455f40-9b26-4705-a189-0218e6051730")
    ).rejects.toThrow(CustomError);
  });

  it("Internal error handling", async () => {
    const mockresult=[
        [
          { "error": "[{\"status\":500, \"message\":\"Internal error\"}]",
          }
        ]
      ]
    sequelize.query.mockResolvedValue((mockresult));
    await expect(
        updateCITableV2(inputJson,"BFB0E522-BDD3-4264-B9B5-0E031D43A31B","91455f40-9b26-4705-a189-0218e6051730")
    ).rejects.toThrow(InternalError);
  });
});
