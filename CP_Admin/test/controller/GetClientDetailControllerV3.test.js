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
const {  getClientsByUserIdV3 } = require("../../controller/GetClientsDetailController");

 //v3
 describe("getClientsByUserIdV3", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario getClientsByUserIdV3", async () => {
      const mockResult = [
        [
          {
            "clientId": "70247FCD-7ABC-41E2-8C33-81A8158BD714",
            "name": "Accenture"
          }
        ]
      ];
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getClientsByUserIdV3('6F5DABBA-6F5DABBA-6F5DABBA');
      //Assert Check
      expect(res[0]).toHaveProperty('clientId');
      expect(res[0]).toHaveProperty('name');

    });

    it("Catch Block Error Handling for getClientsByUserId", async () => {
      const mockError = [[{ ErrorMessage: "User doesnot exist" }]]
      sequelize.query.mockResolvedValue(mockError);
      await expect(getClientsByUserIdV3('6F5DABBA-6F5DABBA-6F5DABBA')).rejects.toThrow(Error);
    });

  })
  
 