const {
  bulkUploadData,
} = require("../../controller/ChangeImpactUploadController");
const azureController = require("../../http-bulk-upload-post/index");
const { InternalError, CustomError } = require("@cp/common");

jest.mock("../../controller/ChangeImpactUploadController", () => ({
  bulkUploadData: jest.fn(),
}));


jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("@cp/common/src/middleware/auth", () =>
  jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  })
);

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{ UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A', ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B' }]
    ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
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
      const { error } = schema.validate(context.req.params);
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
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

describe("Test Case for ChangeImpact Download GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
    };
    req = {
      headers: {
        'content-type': 'text/csv'
      },
      body: {
        fileName: "abc.csv",
        clientId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
        projectId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
      }
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    bulkUploadData.mockResolvedValue({
      message: `Success`,
      errorFileName: null
    });
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.error).toBeUndefined();
  });

  it("error in template", async () => {
    bulkUploadData.mockResolvedValue({
      message: `Failed`,
      errorFileName: "level04 is invalid"
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error scenario", async () => {
    req.body.fileName = "abc"
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Schema Error Uknown param", async () => {
    req.body.fileName = 1
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild Data", async () => {
    req.body.fileName = 1
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild FileType", async () => {
    req.body.fileName = "abc.txt"
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Invaild ContentType", async () => {
    req.headers['content-type'] = 'application/json'
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Data not found Error Handling", async () => {
    bulkUploadData.mockImplementation(() => {
      const error = new Error("File not found")
      error.statusCode = 404
      throw error
    });
    expect(azureController(context, req)).rejects.toThrow(CustomError);
  });

  it("Catch Block Error Handling", async () => {
    bulkUploadData.mockRejectedValue(new Error("Internal Error Occured"));
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
