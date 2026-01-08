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
const { getClientsByUserIdV2, getClientLevels } = require("../../controller/GetClientsDetailController");

describe('GetClientsDetailController', () => {

  describe("getClientsByUserIdV2", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario getClientsByUserIdV2", async () => {
      const mockResult = [
        [
          {
            "clientUId": "70247FCD-7ABC-41E2-8C33-81A8158BD714",
            "name": "Accenture"
          }
        ]
      ];
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getClientsByUserIdV2('6F5DABBA-6F5DABBA-6F5DABBA');
      //Assert Check
      expect(res[0]).toHaveProperty('clientUId');
      expect(res[0]).toHaveProperty('name');

    });

    it("Catch Block Error Handling for getClientsByUserId", async () => {
      const mockError = [[{ ErrorMessage: "User doesnot exist" }]]
      sequelize.query.mockResolvedValue(mockError);
      await expect(getClientsByUserIdV2('6F5DABBA-6F5DABBA-6F5DABBA')).rejects.toThrow(Error);
    });

  })

  describe("getClientLevels", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario getClientLevels", async () => {
      const mockResult = [
        {
          "clientId": "0259691A-E2D1-452C-AEC4-30E01400FE7A",
          "clientName": "RN",
          "level1Label": "Level 1",
          "level2Label": "Level 2",
          "level01": [
            {
              "id": "BA75DCDF-5EF9-4232-86B2-077F65C41B65",
              "name": "new sample 111",
              "level02": [
                {
                  "id": "E3DD8003-7C25-4E3A-B076-46EAB8DCA219",
                  "name": "new sample 222"
                }
              ]
            }
          ]
        }
      ];
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getClientLevels();
      //Assert Check
      expect(res[0]).toHaveProperty('clientId');
      expect(res[0]).toHaveProperty('clientName');
    });

    it("Catch Block Error Handling", async () => {
      const error = new Error("Esocket Error");
      sequelize.query.mockResolvedValue({ ErrorMessage: "Esocket Error" });
      await expect(getClientLevels()).rejects.toThrow(error);
    });

  })

})
