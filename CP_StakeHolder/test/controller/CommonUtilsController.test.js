const { API_ROLES } = require('@cp/common');
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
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

const mockContext = {
    roles: [
        API_ROLES.SuperAdmin
    ],
    userInfoUId: 'myUserId',
}


const { getProjectIds, getUserRole, getBearerToken  } = require("../../controller/CommonUtilsController");
jest.mock("axios");
const axios = require("axios");


describe("getProjectIds", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario with Program", async () => {
        sequelize.query.mockResolvedValue([[{ project_id: "uushs-9596-jdfnjls" }]]);
        const result = await getProjectIds(mockContext, "96869-vfnrv-t9vgu89", "PROGRAM");
        expect(result).toEqual("uushs-9596-jdfnjls");
    });

    it("success scenario with Project", async () => {
        const result = await getProjectIds(mockContext, "uushs-9596-jdfnjls", "PROJECT");
        expect(result).toEqual("uushs-9596-jdfnjls");
    });
    
    it("Error case - generic", async () => {
        sequelize.query.mockResolvedValue(new Error());
        await expect(getProjectIds(mockContext, "96869-vfnrv-t9vgu89", "PROGRAM")).rejects.toThrow(Error);
    });



describe("getUserRole", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("should return roles from sequelize query", async () => {
        const mockUserEmail = "test@example.com";
        const mockResult = [{ role: "Admin" }];
        sequelize.query.mockResolvedValueOnce([mockResult]);

        const result = await getUserRole(mockUserEmail);
        expect(sequelize.query).toHaveBeenCalledWith(
            'EXEC [usp_getrolesbyemailId] @EmailId=:userEmail',
            {
                replacements: { userEmail: mockUserEmail },
                type: "raw"
            }
        );
        expect(result).toEqual(mockResult);
    });
});


describe("getBearerToken", () => {
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("should return token from DWH API", async () => {
        const mockToken = "abc123token";
        axios.post.mockResolvedValueOnce({ data: { access_token: mockToken } });

        const context = {
            log: { error: jest.fn() }
        };

        const result = await getBearerToken(context);
        expect(result).toBe(mockToken);
        expect(axios.post).toHaveBeenCalled();
    });

    it("should log error and return undefined on failure", async () => {
        const context = {
            log: { error: jest.fn() }
        };

        axios.post.mockRejectedValueOnce(new Error("Request failed"));

        const result = await getBearerToken(context);
        expect(context.log.error).toHaveBeenCalledWith('axios error.. ', "Request failed");
        expect(result).toBeUndefined();
    });
});



});
