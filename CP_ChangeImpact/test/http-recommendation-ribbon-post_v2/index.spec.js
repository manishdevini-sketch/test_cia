jest.mock("../../controller/RecommendationRibbonControllerV2", () => ({
    getCIRecommendationsV2: jest.fn(),
}));

const {
    middleware,
    InternalError,
    BadRequestError,
    InvalidParamError,
    API_ROLES,
    clientRecordGuard,
    IDS_LEVEL,
    readGuard,
    retrieveClientUIdFromProgramUId,
    retrieveClientUIdFromProjectUId,
    routeGuard,
    customJoi,
} = require("@cp/common");

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("@cp/common/src/middleware/auth", () =>
    jest.fn((ctx) => {
        ctx.email = "johndoe@cmp.com";
    })
);


jest.mock("@cp/common", () => ({
    ...jest.requireActual("@cp/common"),
    routeGuard: jest.fn(() => jest.fn()),
    // readGuard: jest.fn(() => jest.fn()),
    readGuard: jest.fn((props) => {
        props.getIds({}, { query: { id: '035b703d-2e7e-4b69-89cc-545382177666' } })
        props.getLevel({}, { query: { level: 'PROGRAM' } })
        return jest.fn()
    }),
    writeGuard: jest.fn((props) => {
        props.getIds({}, { query: { projectId: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' } })
        props.getLevel()
        return jest.fn()
    }),
    //clientRecordGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
        ctx.projectId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
        ctx.programId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
        return ctx
    }),
    middleware: jest
        .fn()
        .mockImplementation((middlewares, handler) => async (context, req) => {
            for (const middleware of middlewares) {
                await middleware(context, req);
            }
            await handler(context, req);
        }),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate({ ...req.query, ...req.body });
            if (error) {
                options.transformErrorMessage(error.message);
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req);
            }
        }),
}));

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
    retrieveClientUIdFromProgramUId: jest.fn(() => {
        return '035b703d-2e7e-4b69-89cc-545382177666'
    }),
    retrieveClientUIdFromProjectUId: jest.fn(() => {
        return '035b703d-2e7e-4b69-89cc-545382177666'
    }),
}));

jest.mock('../../models/Project.model', () => {
    const mockSequelize = require('../mock-sequelize');
    const ProjectModel = mockSequelize.define('Project', {
        uid: 'myProjectId',
        programUId: 'myProgramId',
    });
    ProjectModel.findByPk = async (id) => {
        return ProjectModel.findOne({
            where: {
                uid: id
            }
        })
    }
    return {
        ProjectModel
    };
});

jest.setTimeout(10000);

const {
    getCIRecommendationsV2,
} = require("../../controller/RecommendationRibbonControllerV2");
const azureController = require("../../http-recommendation-ribbon-post_v2/index");

describe("Test Case for http-recommendation-ribbon-post_v2 Azure Func", () => {
    let context;
    let req = {};
    beforeEach(() => {
        context = {
            log: jest.fn(),
            log: { info: jest.fn() },
            done: jest.fn(),
            res: { status: {}, body: {} },
            bindingData: {},
            req: { params: {}, query: {} },
            clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
            roles: ['Organization_Editor_Access']
        };
        req = {
            body: {
                "people": {
                    "cultureBehaviorChange": {
                        "scale": "Medium"
                    },
                    "employeeExperience": {
                        "scale": "Medium"
                    },
                    "ide": {
                        "scale": "Low"
                    },
                    "leadership": {
                        "scale": "Low"
                    },
                    "learningSkilling": {
                        "scale": "Medium"
                    },
                    "scale": "Low"
                },
                "process": {
                    "governance": {
                        "scale": "Medium"
                    },
                    "opModel": {
                        "scale": "High"
                    },
                    "orgDesign": {
                        "scale": "Medium"
                    },
                    "processProcedure": {
                        "scale": "Very High"
                    },
                    "rolesResponsibilities": {
                        "scale": "High"
                    },
                    "sustainability": {
                        "scale": "Low"
                    },
                    "workingWays": {
                        "scale": "High"
                    },
                    "scale": "Medium"
                },
                "technology": {
                    "dataAnalytics": {
                        "scale": "Low"
                    },
                    "insightsReporting": {
                        "scale": "Low"
                    },
                    "security": {
                        "scale": "Low"
                    },
                    "systemPlatform": {
                        "scale": "Low"
                    },
                    "toolsTemplate": {
                        "scale": "Low"
                    },
                    "scale": "Low"
                }
            },
            query: {
                id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
                level: "PROJECT"
            },
            headers: {
                'authorization': 'Bearer mockToken123',
            },

        };
        req.params = { clientUId: '035b703d-2e7e-4b69-89cc-545382177666' }
    });
    afterEach(() => {
        jest.clearAllMocks();
    });

    it("Success Scenario - Level Project", async () => {
        getCIRecommendationsV2.mockResolvedValue([]);
        await azureController(context, req);
        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);
        expect(context.res.body).toHaveProperty("data");
    });

    it("Success Scenario - Level Program", async () => {
        req.query = {
            id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
            level: "PROGRAM"
        }
        getCIRecommendationsV2.mockResolvedValue([]);
        await azureController(context, req);
        expect(context.res).toHaveProperty("body");
        expect(context.res.body).toHaveProperty("success", true);
        expect(context.res.body).toHaveProperty("data");
    });

    it("BadRequestError Error scenario", async () => {
        req.body.invalidParam = "1";
        expect(azureController(context, req)).rejects.toThrow(BadRequestError);
    });

    it("InvalidParamError Error scenario", async () => {
        req.body = {
            "people": {
                "cultureBehaviorChange": {
                    "scale": "Medium"
                },
                "employeeExperience": {
                    "scale": "Medium"
                },
                "ide": {
                    "scale": "Low"
                },
                "leadership": {
                    "scale": "Low"
                },
                "learningSkilling": {
                    "scale": "Medium"
                },
                "scale": "Low"
            },
            "process": {
                "governance": {
                    "scale": "Medium"
                },
                "opModel": {
                    "scale": "High"
                },
                "orgDesign": {
                    "scale": "Medium"
                },
                "processProcedure": {
                    "scale": "Very High"
                },
                "rolesResponsibilities": {
                    "scale": "High"
                },
                "sustainability": {
                    "scale": "Low"
                },
                "workingWays": {
                    "scale": "High"
                },
                "scale": "Medium"
            },
            "technology": {
                "dataAnalytics": {
                    "scale": "Low"
                },
                "insightsReporting": {
                    "scale": "Low"
                },
                "security": {
                    "scale": "Low"
                },
                "systemPlatform": {
                    "scale": "Low"
                },
                "toolsTemplate": {
                    "scale": "Low"
                },
                "scale": "Low-1"
            }
        }
        expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
    });

    it("InternalError Error scenario", async () => {
        const error = new InternalError();
        getCIRecommendationsV2.mockRejectedValue(error);
        await expect(azureController(context, req)).rejects.toThrow(InternalError);
    });

});
