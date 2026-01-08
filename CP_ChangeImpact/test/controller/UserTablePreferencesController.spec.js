const sequelize = require("../../config/mockSequelize");
const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");
const { API_ROLES } = require('@cp/common')
 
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
 
const mssqlDB = require("../../config/mssqldatabase");
const  { executeQuery}  = require("../../config/mssqldatabase");
jest.mock('../../config/mssqldatabase', () => ({
    executeQuery: jest.fn(),
  }));
 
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
        const mockCiResult = [
            {
                Columns: JSON.stringify({
                    activeColumns: [
                        { name: 'title', isFreeze: false },
                        { name: 'changeimpactId', isFreeze: false },
                        { name: 'stakeholderGroups', isFreeze: false },
                        { name: 'degreeOfImpactPeople', isFreeze: false },
                        { name: 'degreeOfImpactProcess', isFreeze: false },
                        { name: 'degreeOfImpactTechnology', isFreeze: false },
                        { name: 'location3', isFreeze: false },
                        { name: 'owner', isFreeze: false },
                        { name: 'startDate', isFreeze: false }
                    ],
                    sortBy: 'id',
                    sortDir: 'asc'
                })
            }
        ];
        executeQuery.mockResolvedValue(mockCiResult);
        const expectedResult =  {
            activeColumns: [
              { name: 'title', isFreeze: false },
              { name: 'changeimpactId', isFreeze: false },
              { name: 'stakeholderGroups', isFreeze: false },
              { name: 'degreeOfImpactPeople', isFreeze: false },
              { name: 'degreeOfImpactProcess', isFreeze: false },
              { name: 'degreeOfImpactTechnology', isFreeze: false },
              { name: 'location3', isFreeze: false },
              { name: 'owner', isFreeze: false },
              { name: 'startDate', isFreeze: false }
            ],
            sortBy: 'id',
            sortDir: 'asc'
          }
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        //expect(result).toEqual(expectedResult);
        expect(result.activeColumns[0]).toHaveProperty("name");
    });
 
    it("success scenario : get Table Preference null result - 1", async () => {
        const mockCiResult = [[
            {
                UserTablePreferencesUId: "F3545AD6-03C5-40BC-9C9A-79060A9BB37D",
                UserInfoUId: "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
                TableName: "CommunicationTest"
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
 
   
});