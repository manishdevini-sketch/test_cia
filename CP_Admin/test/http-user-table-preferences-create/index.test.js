const { CustomError, InternalError } = require('@cp/common')
// const { errorMsg, ProgramErrorCode } = require('../../config/constant')
const { saveOrUpdateUserTablePreferences } = require('../../controller/UserTablePreferencesController')
const azureHandler = require('../../http-user-table-preferences-create/index')

// const programId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
// const clientId = 'ceb3f04b-65cf-4631-b76e-c5e8cb44706a'

jest.mock('../../controller/UserTablePreferencesController', () => ({
    saveOrUpdateUserTablePreferences: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))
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

jest.mock('@cp/common', () => ({
    ...jest.requireActual('@cp/common'),
    middleware: jest
        .fn()
        .mockImplementation((middlewares, handler) => async (context, req) => {
            for (const middleware of middlewares) {
                await middleware(context, req)
            }
            await handler(context, req)
        }),
}))


// jest.mock('@cp/common', () => ({
//     ...jest.requireActual('@cp/common'),
//     auth: jest.fn((ctx) => {
//         ctx.email = 'johndoe@cmp.com'
//     }),
//     routeGuard: jest.fn(() => jest.fn()),
//     clientRecordGuard: jest
//         .fn()
//         .mockImplementationOnce((fn) => {
//             fn({}, { query: { clientId } })
//             return jest.fn()
//         })
//         .mockImplementationOnce((fn) => {
//             fn({}, { query: { programId } })
//             return jest.fn()
//         }),
//     readGuard: jest.fn(() => jest.fn()),
//     writeGuard: jest.fn((props) => {
//         props.getIds({}, { query: { programId } })
//         props.getLevel()
//         return jest.fn()
//     }),
//     retrieveClientUIdFromProgramUId: jest.fn(),
//     retrieveClientUIdFromProjectUId: jest.fn(),
//     middleware: jest
//         .fn()
//         .mockImplementation((middlewares, handler) => async (context, req) => {
//             for (const middleware of middlewares) {
//                 await middleware(context, req)
//             }
//             await handler(context, req)
//         }),
// }))

jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate
                ({
                    userInfoUId: req.body.userInfoUId,
                    table: req.body.table,
                    columns: req.body.columns,
                    level: req.body.level
                });
            if (error) {
                options.transformErrorMessage(error.details[0].path[0] === "priority" ? error.details[0].message : [error]);
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req);
            }
        }),
}))

describe('Test Case for index(http-user-table-preferences-create) Azure Func', () => {
    let context;
    let req = {};

    beforeEach(() => {
        context = {
            log: jest.fn(), done: jest.fn(), res: { status: {}, body: {} },
            bindingData: {}, req: { params: {}, query: {} },
            clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
            roles: ['Organization_Editor_Access']
        };

        req = {
            params: { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" },
            body: {
                "userInfoUId": "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
                "table": "CommunicationTest",
                "level": "PROGRAM",
                "columns": {
                    "activeColumns": [
                        "Age",
                        "name"
                    ],
                    "sortBy": "Age",
                    "sortDir": "desc"
                }
            },
        }
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it("should return status code 200", async () => {
        const mockResult = [
            [{
                Output_JSON: '[{ "OutputMessage": "Table Preference is successfully saved !","OutputCode":1}]'
            }]
        ];
        saveOrUpdateUserTablePreferences.mockResolvedValue(mockResult);
        await azureHandler(context, req);

        expect(context.res.status).toEqual(200);
        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);
    });

    it('should return status code 422 - UserInfoUId is not present in db', async () => {
        const mockResult = [
            [{
                Error: '[{ "status": 422, "message": "UserInfoUId is not valid" }]'
            }]
        ];
        saveOrUpdateUserTablePreferences.mockResolvedValue(mockResult);

        try {
            await azureHandler(context, req);
        } catch (error) {
            expect(error.status).toEqual(422);
            expect(error.message).toEqual('UserInfoUId is not valid');
        }
    });

    it("should handle invalid/new key", async () => {
        req.body = {
            "userInfoUId1": "8BF207C5-3C33-419E-9BBE-05E738AF3C3F",
            "table": "CommunicationTest",
            "level": "PROGRAM",
            "columns": {
                "activeColumns": [
                    "Age",
                    "name"
                ],
                "sortBy": "Age",
                "sortDir": "desc"
            }
        }
        expect(azureHandler(context, req)).rejects.toThrow(CustomError);
    });

    it("should handle invalide UID ", async () => {
        req.body = {
            "userInfoUId": "8BF207C5-3C33-419E-9BBE-05E738AF3C3F2",
            "table": "CommunicationTest",
            "level": "PROGRAM",
            "columns": {
                "activeColumns": [
                    "Age",
                    "name"
                ],
                "sortBy": "Age",
                "sortDir": "desc"
            }
        }
        expect(azureHandler(context, req)).rejects.toThrow(CustomError);
    });

    it('should handle InternalError when an unknown error occurs', async () => {
        saveOrUpdateUserTablePreferences.mockRejectedValue(new Error('Unknown error'));
        try {
            await azureHandler(context, req);
        } catch (error) {
            expect(error).toBeInstanceOf(InternalError);
            expect(error.message).toBe('Unknown error');
        }
    });

    it("Error Scenario for 400", async () => {
        req.body = {};
        await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
    });

    it("should return status code 422 invalid data type in payload", async () => {
        req.body.table = null;
        await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
    });

    it("should return Internal Error ", async () => {
        const mockResult = [
            [{
                Error: '[{ "message": "Internal server error"}]'
            }]
        ];
        saveOrUpdateUserTablePreferences.mockResolvedValue(mockResult);
        await expect(azureHandler(context, req)).rejects.toThrow(InternalError);
    });

});