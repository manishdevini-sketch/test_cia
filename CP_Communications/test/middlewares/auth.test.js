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

const { ForbiddenError, InternalError } = require('@cp/common');
const { auth, clientAdminAuthenticator, checkUsersRoleAccess } = require("../../middleware/auth");

const {
    getUserRole,
} = require("../../controller/CommonUtilsController");
jest.mock("../../controller/CommonUtilsController", () => ({
    getUserRole: jest.fn(),
}));

const {
    checkUserRoleAccess,
} = require("../../controller/AccessController");
jest.mock("../../controller/AccessController", () => ({
    checkUserRoleAccess: jest.fn(),
}));

describe("auth", () => {
    let context = {}
    beforeEach(() => {
        context.email = "hello@abc.com"
    })
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario - auth", async () => {
        let roles = [{
            UserInfoUId: "B321B585-F91E-4923-8530-1DFF1B193E87",
            EmailId: "hello@abc.com"
        }]
        getUserRole.mockResolvedValue(roles);
        await auth(context);
        expect(context.roles[0].UserInfoUId).toEqual("B321B585-F91E-4923-8530-1DFF1B193E87");
    });

    it("failure scenario failed query", async () => {
        getUserRole.mockRejectedValue(new Error("No data Found"))
        expect(auth(context)).rejects.toThrow(InternalError);
    });

    it("failure scenario roles not found", async () => {
        getUserRole.mockReturnValue([])
        expect(auth(context)).rejects.toThrow(ForbiddenError);
    });

    it("success scenario - checkUsersRoleAccess", async () => {
        let roles = [{
            UserInfoUId: "B321B585-F91E-4923-8530-1DFF1B193E87",
            EmailId: "hello@abc.com"
        }]
        checkUserRoleAccess.mockResolvedValue(roles);
        await checkUsersRoleAccess(context, '', '');
        expect(context.roles[0].UserInfoUId).toEqual("B321B585-F91E-4923-8530-1DFF1B193E87");
    });
});

describe("clientAdminAuthenticator", () => {
    let context = {}
    beforeEach(() => {
        context.email = "hello@abc.com"
    })
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario", async () => {
        let roles = [{
            UserInfoUId: "B321B585-F91E-4923-8530-1DFF1B193E87",
            EmailId: "hello@abc.com",
            MasterListItemId: 2
        }]
        getUserRole.mockResolvedValue(roles);
        await clientAdminAuthenticator(context);
        expect(context.roles[0].MasterListItemId).toEqual(2);
    });

    it("failure scenario failed query", async () => {
        getUserRole.mockRejectedValue(new Error("No data Found"))
        expect(clientAdminAuthenticator(context)).rejects.toThrow(InternalError);
    });

    it("failure scenario roles not found", async () => {
        getUserRole.mockReturnValue([])
        expect(clientAdminAuthenticator(context)).rejects.toThrow(ForbiddenError);
    });

});