const mssqlDB = require("../../config/mssqldatabase");
const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");
const { API_ROLES } = require('@cp/common')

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
        query: jest.fn().mockResolvedValueOnce({
          recordset: [{ success: true }]
        })
      })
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
                UserTablePreferencesUId: "F3545AD6-03C5-40BC-9C9A-79060A9BB37D",
                UserInfoUId: "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
                TableName: "CommunicationTest",
                Columns: "{\"activeColumns\":[\"Age1\",\"name1\"],\"sortBy\":\"Age\",\"sortDir\":\"desc\"}"
            }
        ]

    mssqlDB.executeQuery.mockResolvedValue(mockCiResult);
        let expectedResult = {
            "activeColumns": [
                "Age1",
                "name1"
            ],
            "sortBy": "Age",
            "sortDir": "desc"
        }
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        expect(result).toEqual(expectedResult);
    });

    it("success scenario : get Table Preference null result - 1", async () => {
        const mockCiResult = [
            {
                UserTablePreferencesUId: "F3545AD6-03C5-40BC-9C9A-79060A9BB37D",
                UserInfoUId: "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
                TableName: "CommunicationTest"
            }
        ]

        mssqlDB.executeQuery.mockResolvedValue(mockCiResult);
        let expectedResult = {}
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        expect(result).toEqual(expectedResult);
    });

    it("success scenario : get Table Preference null result - 2", async () => {
        const mockCiResult = [[]]

        mssqlDB.executeQuery.mockResolvedValue(mockCiResult);
        let expectedResult = {}
        const result = await getUserTablePreferences("8BF207C5-3C33-419E-9BBE-05E738AF3C3F", "PROGRAM");
        expect(result).toEqual(expectedResult);
    });


});