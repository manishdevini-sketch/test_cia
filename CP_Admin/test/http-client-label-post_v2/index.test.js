jest.mock("../../controller/ClientLabelController", () => ({
  updateOrInsertClientLabelData: jest.fn(),
}));

const { InternalError, BadRequestError, InvalidParamError, CustomError } = require("@cp/common");

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common', () => ({
    ...jest.requireActual('@cp/common'),
    auth: jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com',
      ctx.clientId = '7E51E09D-46F4-4C99-8CA0-AF84741C95B2'
    }),
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn(() => jest.fn()),
    readGuard: jest.fn(() => jest.fn()),
    writeGuard: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProgramUId: jest.fn(),
    retrieveClientUIdFromProjectUId: jest.fn(),
    middleware: jest
        .fn()
        .mockImplementation((middlewares, handler) => async (context, req) => {
            for (const middleware of middlewares) {
                await middleware(context, req)
            }
            await handler(context, req)
        }),
    decodeToken: jest.fn(),
    tokenAuthentication: jest.fn()
}))

jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate({
                data: req.body.data,
                createdModifiedBy: context.userInfoUId,
                clientId: req.body.clientId
            })

            if (error) {
                options.transformErrorMessage(JSON.stringify(error))
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req)
            }
        }),
}))

const {
  updateOrInsertClientLabelData,
} = require('../../controller/ClientLabelController')
const azureController = require('../../http-client-label-post_v2/index')

describe("Test Case for updateOrInsertClientLabelData(http-client-label-post) Azure Func", () => {
  let context
  let req
  beforeEach(() => {
    context = { log: jest.fn(), done: jest.fn(), res: { status: {}, body: {} }, bindingData: {}, req: { body: {}, params: {}, query: {} }, roles: [] };
    req = {
      body: {
        "clientId": "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        "data": [
          { "field": "ProcessLevel1", "labelName": "pl1" },
          { "field": "ProcessLevel2", "labelName": "pl2" },
          { "field": "ProcessLevel3", "labelName": "pl3" }
        ]
      }
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    updateOrInsertClientLabelData.mockResolvedValue([]);
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

    it("Success Scenario Not Null Response", async () => {
      let controllerresult = {
        "Location1": "Locations Level 1",
        "Location2": "Locations Level 2",
        "Location3": "Locations Level 3",
        "Level01": " Level 1",
        "Level02": " Level 2",
        "Level03": "Level 3",
        "Level04": "Level 4",
        "ProcessLevel1": "pl1",
        "ProcessLevel2": "pl2",
        "ProcessLevel3": "pl3"
  }
      updateOrInsertClientLabelData.mockResolvedValue(controllerresult);
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body).toHaveProperty("data");
      expect(context.res.body.data).toEqual(controllerresult);
    });

  it("Schema Error scenario1", async () => {
    req.body = []
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario2", async () => {
    req.body = {"clientId" : "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
                "data" : [{ "field": "ProcessLevel1", "labelName": "pl1", "alpha": "beta" }]}
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Catch Block Error Handling", async () => {
    updateOrInsertClientLabelData.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
  it("Schema security Error", async () => {
    req.body = {"clientId" : "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
                "data" : [{ "field": "<script>alert('XSS');</script>", "labelName": "pl1"}]}
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema security Error2", async () => {
    req.body = {"clientId" : "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
                "data" : [{ "field": "ProcessLevel1", "labelName": "<script>alert('XSS');</script>"}]}
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });
});
