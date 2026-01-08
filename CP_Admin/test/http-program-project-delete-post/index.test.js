const { BadRequestError, InternalError } = require("@cp/common");
const handler = require("../../http-program-project-delete-post");
const { deleteProgramProject } = require('../../controller/ProgramProjectController');
const { InvalidParamError } = require("@cp/common/src/errors");

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock("../../controller/ProgramProjectController", () => ({ 
    deleteProgramProject: jest.fn()
}));

jest.mock("../../utils/invaldiate-user-project-access-cache", () => ({
  invalidateUserProjectAccessCache: jest.fn()
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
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
  readGuard: jest.fn((props) => {
    props.getIds({}, { body: { id: 'E96D8FC5-71AB-432A-B0F4-13969A827567'} })
    props.getLevel({}, { body: { level: 'PROJECT'} })
    return jest.fn()
  }),
  clientRecordGuard: jest.fn((fn) => {
    fn({}, { body: { id: 'E96D8FC5-71AB-432A-B0F4-13969A827567'} })
    return jest.fn()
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

jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest
      .fn()
      .mockImplementation((schema, options) => async (context, req) => {
        const { error } = schema.validate(req.body)
        if (error) {
          options.transformErrorMessage(JSON.stringify(error))
        }
        if (options && options.extractValidationContentFromRequest) {
          options.extractValidationContentFromRequest(context, req)
        }
      }),
  }))

describe("http-program-project-delete-post", () => {
  let req;
  let context;
  
  beforeEach(() => {
    req = { 
      body: { 
        id: "645e4e8a-58ed-4c24-bec5-c6cf5efd755a", 
        level: "PROJECT"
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

  it("project level success scenario", async () => {
    deleteProgramProject.mockResolvedValue({});
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toBeUndefined();
  });

  it("program level success scenario", async () => {
    req.body.level = 'PROGRAM'
    deleteProgramProject.mockResolvedValue({});
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toBeUndefined();
  });

  it("InvalidParamsError error scenario", async () => {
    req.body.id = 3
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("INVALID_DATA error scenario", async () => {
    req.body.a = 'a'
    await expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("internal error scenario", async () => {
    deleteProgramProject.mockRejectedValue(new Error());
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });
});
