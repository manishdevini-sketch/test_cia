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
const { auth, clientAdminAuthenticator } = require("../../middleware/auth");

describe("auth", () => {
    let context = {}
    beforeEach(() => {
        context.email = "hello@abc.com"
    })
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario", async () => {
        let roles = [[{
            UserInfoUId: "B321B585-F91E-4923-8530-1DFF1B193E87",
            EmailId: "hello@abc.com"
        }]]
        sequelize.query.mockResolvedValue(roles);
        await auth(context);
        expect(context.userInfoUId).toEqual("B321B585-F91E-4923-8530-1DFF1B193E87");
    });

    it("failure scenario", async () => {
        let context = {};
        expect(auth(context)).rejects.toThrow(ForbiddenError);
    });

    it("failure scenario failed query", async () => {
        sequelize.query.mockRejectedValue(new Error("No data Found"));
        expect(auth(context)).rejects.toThrow(InternalError);
    });

    it("failure scenario roles not found", async () => {
        let roles = [[]]
        sequelize.query.mockResolvedValue(roles);
        expect(auth(context)).rejects.toThrow(ForbiddenError);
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
        let roles = [[{
            UserInfoUId: "B321B585-F91E-4923-8530-1DFF1B193E87",
            EmailId: "hello@abc.com",
            MasterListItemId: 2
        }]]
        sequelize.query.mockResolvedValue(roles);
        await clientAdminAuthenticator(context);
        expect(context.roles[0].MasterListItemId).toEqual(2);
    });

    it("failure scenario", async () => {
        let context = {};
        expect(clientAdminAuthenticator(context)).rejects.toThrow(ForbiddenError);
    });

    it("failure scenario failed query", async () => {
        sequelize.query.mockRejectedValue(new Error("No data Found"));
        expect(clientAdminAuthenticator(context)).rejects.toThrow(InternalError);
    });

    it("failure scenario roles not found", async () => {
        let roles = [[]]
        sequelize.query.mockResolvedValue(roles);
        expect(clientAdminAuthenticator(context)).rejects.toThrow(ForbiddenError);
    });

});