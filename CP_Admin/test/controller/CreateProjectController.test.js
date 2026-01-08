jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const { InternalError, InvalidParamError } = require("@cp/common");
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

const { createProject } = require("../../controller/CreateProjectController");
const invalidateUserProjectCacheModule = require('../../utils/invaldiate-user-project-access-cache');
const { CustomError } = require("@cp/common/src/errors");
jest.mock('../../utils/invaldiate-user-project-access-cache', () => ({
    invalidateUserProjectAccessCache: jest.fn()
}));

describe("createProjectController", () => {
    let reqBody
    let context
    beforeEach(() => {
        context = {
            log: jest.fn(), log: { error: jest.fn() }, done: jest.fn(), res: { status: {}, body: {} },
            bindingData: {}, req: { params: {}, query: {}, headers: {} }
        };
        reqBody = [{
            status: "Draft",
            title: "Sample_Project12332119",
            description: "string",
            leads: "name 1; name 2",
            workstreams: [
                {
                    name: "Operations1",
                    identityLead: "ABC"
                }
            ],
            phases: [
                {
                    name: "phase1",
                    startDate: "2022-11-10T12:30:00.000Z",
                    endDate: "2023-11-10T12:30:00.000Z",
                    milestones: [
                        {
                            name: "one",
                            milestoneDate: "2023-11-10T12:30:00.000Z"
                        }
                    ]
                }
            ]
        }]
    })
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("success scenario with Project", async () => {
        const invalidateUserProjectAccessCacheSpy = jest.spyOn(invalidateUserProjectCacheModule, 'invalidateUserProjectAccessCache').mockImplementation(() => Promise.resolve());
        const mockResult = [
            [{
                Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]'
            }]
        ];

        sequelize.query.mockResolvedValue(mockResult);
        const result = await createProject(reqBody, context);
        const res = JSON.parse(result[0][0].Output_JSON)
        expect(res[0].ProjectId).toEqual('wewe-vfnrv-t9vg344');
        expect(invalidateUserProjectAccessCacheSpy).toHaveBeenCalled();
    });

    it("Error scenario with Project", async () => {
        const invalidateUserProjectAccessCacheSpy = jest.spyOn(invalidateUserProjectCacheModule, 'invalidateUserProjectAccessCache').mockResolvedValue();
        const mockResult = [
            [{
              Error: '[{"message":"Project title already exists", "status": 422}]'
            }]
          ];
        sequelize.query.mockResolvedValue(mockResult);
        await expect(createProject(reqBody, context)).rejects.toThrow(CustomError);
        expect(invalidateUserProjectAccessCacheSpy).not.toHaveBeenCalled();
    });

    it("Error scenario - Custom Error", async () => {
        const invalidateUserProjectAccessCacheSpy = jest.spyOn(invalidateUserProjectCacheModule, 'invalidateUserProjectAccessCache').mockResolvedValue();
        const mockResult = [
            [{
                Error: '[{"OutputMessage":"Data Exists already","status":500}]'
            }]
        ];
        sequelize.query.mockResolvedValue(mockResult);
        await expect(createProject(reqBody, context)).rejects.toThrow(InternalError);
        expect(invalidateUserProjectAccessCacheSpy).not.toHaveBeenCalled();
    });
});
