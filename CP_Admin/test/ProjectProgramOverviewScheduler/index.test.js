jest.mock("@cp/common", () => ({
projProgCompletionRiskCalculations: jest.fn(),
}));
jest.mock("@cp/common/src/logger", () => ({
trackEvent: jest.fn(),
trackException: jest.fn(),
}));

const { projProgCompletionRiskCalculations } = require("@cp/common");
const azureController = require("../../ProjectProgramOverviewScheduler/index");
const { trackEvent, trackException } = require("@cp/common/src/logger");
const sequelize = require("../../config/database");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

describe("Test Case for ProjectProgramOverviewScheduler Azure Func", () => {
const context = { log: jest.fn(), done: jest.fn(), res: {} };
let req = {};
beforeEach(() => {
    req = {
    query: {
        userEmail: "sample@accenture.com",
    },
    headers: {
        authorization:
        "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyRW1haWwiOiJzdXBlcmFkbWluQGFjY2VudHVyZS5jb20iLCJyb2xlSWQiOjEsImlhdCI6MTY5NDA4MDA3OCwiZXhwIjoxNjk0MDkwODc4fQ.OE1XzGYbN9gzWlImELOKX1djV-1TypvDshERxU2zQtQ",
    },
    method: "GET",
    };
});
it("Success Scenario for GET call", async () => {
    const myTimer = { isPastDue: true };
    projProgCompletionRiskCalculations.mockResolvedValue({});
    await azureController(context, myTimer);
    expect(context.log).toHaveBeenCalledWith("scheduler triggered");
});

it("Catch Block Error Handling", async () => {
    projProgCompletionRiskCalculations.mockRejectedValue(
    new Error("Internal Error Occured")
    );
    await azureController(context, req);
    expect(context.res.body.success).toBe(false);
});

it("Success Scenario for GET call with completed tracking and pastDue log", async () => {
    const myTimer = { isPastDue: true };
    const context = {
    log: jest.fn(),
    done: jest.fn(),
    res: {},
    executionContext: { functionName: "ProjectProgramOverviewScheduler" },
    bindingDefinitions: [],
    bindings: {},
    };

    projProgCompletionRiskCalculations.mockResolvedValue({});

    await azureController(context, myTimer);

    expect(context.log).toHaveBeenCalledWith("scheduler triggered");
    expect(context.log).toHaveBeenCalledWith("Data Updation Interrupted!");

    expect(projProgCompletionRiskCalculations).toHaveBeenCalledWith(
    expect.any(Object)
    );

    expect(trackEvent).toHaveBeenCalledWith(
    "scheduler-admin-trigger-completed",
    {
        req: {
        headers: {
            "session-id": "admin-api-scheduler",
            "user-id": "admin-api-scheduler",
        },
        },
        executionContext: context.executionContext,
        bindingDefinitions: context.bindingDefinitions,
        bindings: context.bindings,
    }
    );
});
});
