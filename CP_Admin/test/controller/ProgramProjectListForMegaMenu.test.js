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
const { getProgramProjectListForMegaMenu,getProgramProjectListForMegaMenuV2 } = require("../../controller/ProgramProjectListForMegaMenu");

  describe("getProgramProjectListForMegaMenu", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario", async () => {        
      const mockResult = [
          [
              {
                  "ProgramName": "budfg13853-test",
                  "ProgramUid": "0FDB888C-1B45-407C-854A-2EA8F271DEB5",
                  "ProjectName": "Digital Assistant-Finance4",
                  "ProjectUId": "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D"
              }
          ]
      ]
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getProgramProjectListForMegaMenu('6F5DABBA-6F5DABBA-6F5DABBA');
      //Assert Check
      expect(res).toHaveProperty('programs');
      expect(res.programs[0]).toHaveProperty('projects');
    });
    
    it("No records Scenario", async () => {        
      const mockResult =[[]]
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getProgramProjectListForMegaMenu('6F5DABBA-6F5DABBA-6F5DABBA');
      //Assert Check
      expect(res).toBeNull();     
    });
  })


  describe("getProgramProjectListForMegaMenuV2", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario", async () => {        
      const mockResult = [
          [
              {
                  "ProgramName": "budfg13853-test",
                  "ProgramUid": "0FDB888C-1B45-407C-854A-2EA8F271DEB5",
                  "ProjectName": "Digital Assistant-Finance4",
                  "ProjectUId": "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D"
              }
          ]
      ]
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getProgramProjectListForMegaMenuV2('6F5DABBA-6F5DABBA-6F5DABBA');
      //Assert Check
      expect(res).toHaveProperty('programs');
      expect(res.programs[0]).toHaveProperty('projects');
    });
    
    it("No records Scenario", async () => {        
      const mockResult =[[]]
      // Mocking the sequelize.query method
      sequelize.query.mockResolvedValue(mockResult);
      const res = await getProgramProjectListForMegaMenuV2('6F5DABBA-6F5DABBA-6F5DABBA');
      //Assert Check
      expect(res).toBeNull();     
    });
  })
