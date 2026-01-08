const sequelize = require("../../config/mockSequelize");
const { saveOrUpdateUserTablePreferences } = require("../../controller/UserTablePreferencesController");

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

describe("saveOrUpdateUserTablePreferences", () => {
    let preferences;
    let context;
    beforeEach(() => {
        context = {
            error: jest.fn(),
            log: jest.fn(),
            log: { error: jest.fn() },
        };

        preferences = {
            "userInfoUId": "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
            "table": "CommunicationTest",
            "columns": {
                "columns": [
                    {
                        "name": "Age",
                        "visible": true,
                        "order": 1,
                        "sort": "desc"
                    },
                    {
                        "name": "Name",
                        "visible": true,
                        "order": 2,
                        "sort": "asc"
                    },
                    {
                        "name": "Email",
                        "visible": false,
                        "order": 3,
                        "sort": null
                    }
                ]
            }
        }
    });
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario : create a new Table Preference", async () => {
        const response = [
            {
                OutputMessage: "User table preferences updated successfully!",
                OutputCode: 1,
            },
        ];

        sequelize.query.mockImplementation((query) => {
            if (query.includes("usp_upsertusertablepreferences")) {
                return [response];
            }
            return null;
        });

        const result = await saveOrUpdateUserTablePreferences(preferences);
        expect(result[0][0]).toHaveProperty("OutputMessage", "User table preferences updated successfully!");
    });

    it("failure scenario", async () => {
        sequelize.query.mockRejectedValue(new Error());
        await expect(
            saveOrUpdateUserTablePreferences(preferences)
        ).rejects.toThrow(Error);
    });

});