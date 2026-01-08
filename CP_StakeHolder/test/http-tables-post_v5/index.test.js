const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select"
    },
    define: jest.fn(),
  };
});
jest.mock("../../controller/StakeholderGroupTable", () => ({
  findAllV4: jest.fn(),
}));

jest.mock("../../controller/UserTablePreferencesController", () => ({
    getUserTablePreferences: jest.fn(),
  }));

const { InternalError, BadRequestError } = require("@cp/common");


jest.mock('../../controller/CommonUtilsController', () => ({
  getBearerToken: jest.fn(),
}))

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));

jest.mock('@cp/common', () => ({
  ...jest.requireActual("@cp/common"),
  middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
    for (const middleware of middlewares) {
      await middleware(context, req);
    }
    await handler(context, req);
  }),
}));

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
    const { error } = schema.validate({
      id: req.body.id,
      level: req.body.level,
    });

    if (error) {
      options.transformErrorMessage(error.details[0].path[0] === "id" ? error.details[0].message : [error]);
    }
    if (options && options.extractValidationContentFromRequest) {
      options.extractValidationContentFromRequest(context, req);
    }
  })
}));

const { findAllV4 } = require("../../controller/StakeholderGroupTable");
const azureController = require("../../http-tables-post_v5/index");
const { InvalidParamError } = require("@cp/common/src/errors");

describe("Test Case for http-tables-get_v5 GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666'
    };
    req = {
      body: {},
      params: {}
    };
    req.params.clientUId =  '035b703d-2e7e-4b69-89cc-545382177666'
    req.body = {
      id: "035b703d-2e7e-4b69-89cc-545382177666",
      level: "PROJECT",
      workstreamIds: [],
      level04Ids: [],
      location1Ids: ['125b703d-2e7e-4b69-89cc-545382177666'],
      location2Ids: [],
      location3Ids: [],
      businessProcessLevel1Ids: [],
      businessProcessLevel2Ids: [],
      businessProcessLevel3Ids: []
    };
    context.roles = ['Organization_Viewer_Access']
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  
    
    

  it("Success Scenario Null", async () => {
    findAllV4.mockResolvedValue([]);

    getUserTablePreferences.mockResolvedValue({
        "activeColumns": [
          "Age1",
          "name1"
        ],
        "sortBy": "Age",
        "sortDir": "desc"
      })
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario Not Null Response - PROJECT LEVEL", async () => {
    findAllV4.mockResolvedValue([{
      level04: {name: "TestSG", id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF"},
      noOfEmployees: "[101-500]",
      influence: "Low",
      involvement: "Low",
      ciPeople: "Low",
      ciProcess: "Low",
      ciTechnology: "Low",
    }]);

    getUserTablePreferences.mockResolvedValue({
        "activeColumns": [
          "Age1",
          "name1"
        ],
        "sortBy": "Age",
        "sortDir": "desc"
      })
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");

  });

  it("Success Scenario Not Null Response - PROGRAM LEVEL", async () => {
    req.body.level = "PROGRAM";
    findAllV4.mockResolvedValue([{
      level04: {name: "TestSG", id: "8FF33507-79FF-4B0F-B93C-4EC95B32DBCF"},
      noOfEmployees: "[101-500]",
      influence: "Low",
      involvement: "Low",
      ciPeople: "Low",
      ciProcess: "Low",
      ciTechnology: "Low",
    }]);

    getUserTablePreferences.mockResolvedValue({
        "activeColumns": [
          "Age1",
          "name1"
        ],
        "sortBy": "Age",
        "sortDir": "desc"
      })
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Schema Error scenario - invalid param", async () => {
    req.body.level = "ABC";
    req.body.id = "8";
    expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Error scenario", async () => {
    req.body = {};
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });


  it("Catch Block Error Handling", async () => {
    findAllV4.mockResolvedValue(null);
    await expect(azureController(context,req)).rejects.toThrow(InternalError);
  });
});
