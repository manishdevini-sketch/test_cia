jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

const { BadRequestError, InternalError, InvalidParamError } = require("@cp/common");
const {
  getCITableDetailsV6,
} = require("../../controller/ChangeImpactsTableController");
const handler = require("../../http-table-post_v7");
const constant = require("../../config/constant");
const { invalidateCITableCache } = require('../../utils/invalidate-ci-table-cache');
const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");
const zlib = require('zlib');
const { promisify } = require('util');
const gunzip = promisify(zlib.gunzip);

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("../../utils/invalidate-ci-table-cache", () => ({
  invalidateCITableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../controller/UserTablePreferencesController", () => ({
  getUserTablePreferences: jest.fn(),
}));

jest.mock("../../controller/ChangeImpactsTableController", () => {
  const originalModule = jest.requireActual(
    "../../controller/ChangeImpactsTableController"
  );
  return {
    __esModule: true,
    ...originalModule,
    getCITableDetailsV6: jest.fn(),
  };
});

jest.mock("@cp/common/src/middleware/auth", () =>
  jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
  })
);

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  __esModule: true,
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
    ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
    ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
    return ctx
  }),
  readGuard: jest.fn((props) => {
    props.getIds({}, { body: { id: '035b703d-2e7e-4b69-89cc-545382177666' } })
    props.getLevel({}, { body: { level: 'PROGRAM' } })
    return jest.fn()
  }),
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
  convertToNewLine: jest.fn((text) => text.replace(/\\n/g, '\n')),
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  ...jest.requireActual("@senacor/azure-function-middleware"),
  __esModule: true,
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        ...req.body,
      });
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
    
}));

// const { getUserTablePreferences } = require("../../controller/UserTablePreferencesController");

describe("Test Case for http-table-post_v6 Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      body: {
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: constant.Ids_Level_Program,
      }
    };
    context = {
     res: {},
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    getCITableDetailsV6.mockResolvedValue({
      changeImpactData: [
        {
          id: '8F1B202A-A3B8-46B2-A9F6-0F9376894CE0',
          changeimpactId: 'CI-8538',
          title: 'test1',
          startDate: '2025-02-15T00:00:00.000Z',
          level04Groups: '[{"name":"SG1"}]',
          perceptionOfChangeNegative: null,
          perceptionOfChangePositive: '[{"name":"SG1"}]',
          perceptionOfChangeNeutral: null,
          perceptionOfChangeTbd: null,
          notes: '{"notes":"","modifiedBy":"5D8DB27E-9E0F-459B-A111-D335F5EA7987","modifiedOn":"2025-02-12T07:02:32.013"}',
          numStakeholders: '[101-500]',
          numCommsPlanned: 0,
          workstreams: null,
          location1: 'Asia',
          location2: 'China',
          location3: 'Shanghai',
          riskScore: 'TBD',
          summary: 'testing',
          currentState: 'WIP',
          futureState: 'Done',
          owner: 'ak',
          riskLevel: 'TBD',
          riskLikelihood: 'Low',
          endDate: null,
          projectDependencies: null,
          degreeOfImpactPeople: 'No Impact',
          CultureBehavior: 'No Impact',
          EmployeeExperience: 'No Impact',
          InclusioAndDiversity: 'No Impact',
          Leadership: 'No Impact',
          LearningSkilling: 'No Impact',
          degreeOfImpactProcess: 'No Impact',
          Governance: 'No Impact',
          OperationalModel: 'No Impact',
          OrgDesign: 'No Impact',
          ProcessProcedures: 'No Impact',
          RolesResponsibilities: 'No Impact',
          Sustainability: 'No Impact',
          WaysOfWorking: 'No Impact',
          degreeOfImpactTechnology: 'No Impact',
          DataAnalytics: 'No Impact',
          InsightsReporting: 'No Impact',
          Security: 'No Impact',
          SystemPlatform: 'No Impact',
          ToolsTemplate: 'No Impact',
          processLevel1: null,
          processLevel2: null,
          processLevel3: null,
          creator: 'T240686.01.OrgEditor',
          level01: '[{"id":"9F9CA939-D831-4428-AC8C-228975F52A5C","name":"A10"}]',
          level02: '[{"id":"0DBCC200-08B9-4048-BB42-822FD34C30A3","name":"B10"}]',
          level03: '[{"id":"6C9A4DCC-FCC1-470D-A17B-D6A17A68FE64","name":"C10"}]',
          projectId: 'DE9A5BE9-458F-4B06-A951-FA8D431E7D16',
          projectName: 'SG graph project1'
        }
      ]
    });
    getUserTablePreferences.mockResolvedValue({
      "activeColumns": [
        "Age1",
        "name1"
      ],
      "sortBy": "Age",
      "sortDir": "desc"
    })

    await handler(context, req);
    const decompressedBody = JSON.parse(await gunzip(context.res.body));
    expect(decompressedBody).toHaveProperty("success", true);
    expect(decompressedBody).toHaveProperty("data");
  });

  it("should throw invalid req error", async () => {
    req.body = {};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("should throw invalid param error", async () => {
    req.body.level = 1;
    expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("should handle service error", async () => {
    const error = new InternalError();
    getCITableDetailsV6.mockRejectedValue(error);
    expect(handler(context, req)).rejects.toThrow(InternalError);
  });
});
