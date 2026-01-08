const { BadRequestError, InternalError } = require("@cp/common");
const handler = require("../../http-communication-delete");
const { deleteCommunication } = require('../../services/communications.service');
const { InvalidParamError } = require("@cp/common/src/errors");

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock("../../services/communications.service", () => ({
  deleteCommunication: jest.fn()
}));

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
jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
  }),
}));

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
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
      const { error } = schema.validate(req.query);
      if (error) {
        options.transformErrorMessage(error.details[0].type === "string.base" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

jest.mock('../../model/Project.model', () => {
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

describe("http-communication-delete", () => {
  let req;
  let context;
  
  beforeEach(() => {
    req = { 
      query: { 
        projectUId: "645e4e8a-58ed-4c24-bec5-c6cf5efd755a", 
        communicationUIds: "e7740f00-43ae-4cc7-9112-26a025a007c3,9698f2da-528e-43f6-9f6f-a4e6555bff47" 
      }
    };
    context = {
      req,
      res: {
        body: {}
      },
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['Organization_Editor_Access']
    };
    context.req.params = {
      programId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario", async () => {
    deleteCommunication.mockResolvedValue({});

    await handler(context, req);

    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toBeUndefined();
  });

  it("InvalidParamsError error scenario", async () => {
    req.query.projectUId = 3
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("internal error scenario", async () => {
    deleteCommunication.mockRejectedValue(new Error());
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("should pass validation check with white spaces in ids", async () => {
    req.query.communicationUIds = " e7740f00-43ae-4cc7-9112-26a025a007c3 , e7740f00-43ae-4cc7-9112-26a025a007c3 " 
    await expect(handler(context, req)).rejects.not.toThrow(BadRequestError);
  });

  it("Bad request ids - joi validation", async () => {
    req.query.communicationUIds = " e , e7740f00-43ae-4cc7-9112-26a025a007c3 " 
    await expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });
});
