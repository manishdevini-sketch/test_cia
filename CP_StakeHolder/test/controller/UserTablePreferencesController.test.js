const sequelize = require("../../config/mockSequelize");
const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");
const { API_ROLES } = require('@cp/common')
const mssqlDB = require('../../config/mssqldatabase');
const sql = require('mssql');
const  { executeQuery}  = require("../../config/mssqldatabase");

jest.mock('../../config/mssqldatabase', () => ({
    getRequest: jest.fn().mockReturnValue({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValueOnce({
      recordset: [{ success: true }]
    })
  }),
  executeQuery: jest.fn().mockReturnValue({
      request: jest.fn().mockReturnThis(),
      input: jest.fn().mockReturnThis(),
      parameters: jest.fn().mockReturnThis(),
      query: jest.fn().mockResolvedValueOnce()
    })
}));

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

const mockContext = {
    roles: [
        API_ROLES.EnterpriseAdminEditor
    ],
    userInfoUId: 'myUserId',
}

describe("getUserTablePreferences", () => {
    afterEach(() => {
        jest.clearAllMocks()
    })
    it("success scenario : get Table Preference", async () => {
        const mockCiResult = 
            [
                {
                    UserTablePreferencesUId: "F3545AD6-03C5-40BC-9C9A-79060A9BB37D",
                    UserInfoUId: "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
                    TableName: "Stakeholder",
                    Columns: JSON.stringify({
                        activeColumns: [
                            { name: 'stakeholder', isFreeze: false },
                            { name: 'ciPeople', isFreeze: false },
                            { name: 'ciProcess', isFreeze: false },
                            { name: 'ciTechnology', isFreeze: false },
                            { name: 'location3', isFreeze: false },
                            { name: 'noOfLinkedCI', isFreeze: false },
                            { name: 'noOfLinkedComms', isFreeze: false }
                        ],
                        sortBy: 'id',
                        sortDir: 'asc'
                    })
                }
            ]
   
 
        
        executeQuery.mockResolvedValue(mockCiResult);
        const expectedResult =  {
            activeColumns: [
              { name: 'stakeholder', isFreeze: false },
              { name: 'ciPeople', isFreeze: false },
              { name: 'ciProcess', isFreeze: false },
              { name: 'ciTechnology', isFreeze: false },
              { name: 'location3', isFreeze: false },
              { name: 'noOfLinkedCI', isFreeze: false },
              { name: 'noOfLinkedComms', isFreeze: false }
            ],
            sortBy: 'id',
            sortDir: 'asc'
          }
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        expect(result).toEqual(expectedResult);
        //expect(result).toHaveProperty("name");
    });
 
    it("success scenario : get Table Preference null result - 1", async () => {
        const mockCiResult = [[
            {
                UserTablePreferencesUId: "F3545AD6-03C5-40BC-9C9A-79060A9BB37D",
                UserInfoUId: "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
                TableName: "Stakeholder"
            }
        ]]
 
        executeQuery.mockResolvedValue(mockCiResult);
        let expectedResult = {}
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        expect(result).toEqual(expectedResult);
    });
 
    it("success scenario : get Table Preference null result - 2", async () => {
        const mockCiResult = [[]]
 
        executeQuery.mockResolvedValue(mockCiResult);
        let expectedResult = {}
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        expect(result).toEqual(expectedResult);
    });

    it("Catch Block error handling", async () => {
        mssqlDB.executeQuery.mockRejectedValue(new Error())
        await expect(
            getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3", "PROGRAM")
        ).rejects.toThrow(Error);
    });
});