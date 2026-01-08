
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

const handler = require("../../http-change-impact-delete");
const changeImpactController = require('../../controller/ChangeImpactsTableController');
jest.mock('../../controller/ChangeImpactsTableController', () => ({
  ...jest.requireActual('../../controller/ChangeImpactsTableController'),
    deleteCITableRecord: jest.fn(),
}));
  
const { InternalError, CustomError, InvalidParamError,BadRequestError,ForbiddenError } = require("@cp/common");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const mockSequelize = require('../../config/mockSequelize');
 
mockSequelize.query = jest.fn().mockResolvedValue([[{ ProgramUId: 'myProgramUid' }]]);
mockSequelize.QueryTypes = {
  RAW: 'RAW'
};

jest.mock("@cp/common/src/middleware/auth", () =>
  jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  })
);
  
jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  routeGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((guardFunction) => guardFunction),
  middleware: jest.fn()
    .mockImplementation((middlewares, handler) => async (context, req) => {
      for (const middleware of middlewares) {
        await middleware(context, req);
      }
      await handler(context, req);
    }),
  writeGuard: jest.fn(({ getIds }) => {
    return jest.fn((ctx, req) => {
      if (typeof getIds !== 'function') {
        throw new Error("Invalid argument passed to getIds. Argument must be a function");
      }
    });
  }),
}));
   
jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      
      const { error } = schema.validate(req.body);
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

jest.mock('../../models/change-impact.model', () => {
    const mockSequelize = require('../mock-sequelize');
    const ChangeImpactModel = mockSequelize.define('ChangeImpact', {
          uid: 'myChangeImpactId',
          projectUId: 'myProjectUId',
    });
    ChangeImpactModel.findByPk = async (id) => {
      return {projectUId: 'myProjectUId'}
    }
    ChangeImpactModel.findAll = jest.fn();
    return {
        ChangeImpactModel
    };
});

const { errorMsg } = require("../../config/constant");

describe("Test Case for ChangeImpact Download GET Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      log:{info:jest.fn()},
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}},
    };
    req = { body: { changeImpactId: ["BFB0E522-BDD3-4264-B9B5-0E031D43A31B"] }};
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    ChangeImpactModel.findAll.mockResolvedValue([{ project: { program: { clientUId: "clientId" } } }]);
    jest.spyOn(changeImpactController, 'deleteCITableRecord').mockResolvedValue([]);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("Success Scenario - response is null", async () => {
    ChangeImpactModel.findAll.mockResolvedValue([{ project: { program: { clientUId: "clientId" } } }]);
    jest.spyOn(changeImpactController, 'deleteCITableRecord').mockResolvedValue(null);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", false);
    expect(context.res.body).toHaveProperty("data");
  });


  it("Failure Scenario - No data found", async () => {
    ChangeImpactModel.findAll.mockResolvedValue([{ project: { program: { clientUId: "clientId" } } }]);
    jest.spyOn(changeImpactController, 'deleteCITableRecord').mockRejectedValue(new CustomError(errorMsg.NOTFOUND, 404, {
      success: false,
      error: 'Data not found',
    }));
    await expect(handler(context, req)).rejects.toThrow('Data not found');
  });

  it("Schema Error scenario: incorrect uuid pattern  ", async () => {
    req.body = { changeImpactId: ["A"]};
    await expect(handler(context,req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Error scenario: invalid param  ", async () => {
    req.body = { a:1};
    await expect(handler(context,req)).rejects.toThrow(BadRequestError);
  });

  
  it("Catch Block Error Handling - bad request", async () => {
    ChangeImpactModel.findAll.mockResolvedValue([{ project: { program: { clientUId: "clientId" } } }]);
    jest.spyOn(changeImpactController, 'deleteCITableRecord').mockRejectedValue(new Error("undefined"));
    await expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Catch Block Error Handling", async () => {
    ChangeImpactModel.findAll.mockResolvedValue([{ project: { program: { clientUId: "clientId" } } }]);
    jest.spyOn(changeImpactController, 'deleteCITableRecord').mockRejectedValue(new Error("Internal Error Occured"));
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  const { ChangeImpactModel } = require('../../models/change-impact.model');


afterEach(() => {
  jest.clearAllMocks();
});

it("Should throw ForbiddenError if ciRecords length is not equal to changeImpactIds length", async () => {
  // Mocking the database call to return fewer records
  ChangeImpactModel.findAll.mockResolvedValue([{ project: { program: { clientUId: "clientId" } } }]);
  req.body.changeImpactId = ["BFB0E522-BDD3-4264-B9B5-0E031D43A31B","BFB0E522-BDD3-4264-B9B5-0E031D43A31C"]
  await expect(handler(context, req)).rejects.toThrow(ForbiddenError);
});

it("Should throw ForbiddenError if there is an error while finding ciRecords", async () => {
  ChangeImpactModel.findAll.mockRejectedValue(new Error("Database error"));

  await expect(handler(context, req)).rejects.toThrow(ForbiddenError);
});

it("Should throw ForbiddenError if no clientIds are found", async () => {
  ChangeImpactModel.findAll.mockResolvedValue([]);

  await expect(handler(context, req)).rejects.toThrow(ForbiddenError);
});
});
