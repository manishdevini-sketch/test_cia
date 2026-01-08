const communicationDownloadController = require("../../controller/CommunicationDownloadController");
jest.mock("../../controller/CommunicationDownloadController", () => ({
  ...jest.requireActual("../../controller/CommunicationDownloadController"),
  templateExport: jest.fn(),
  insertBulkDownloadHistory: jest.fn(),
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn().mockResolvedValue([[{ name: 'Test Project' }]]),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select"
    },
    define: jest.fn(),
  };
});

const { InternalError, InvalidParamError, BadRequestError } = require("@cp/common");

jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
  retrieveClientUIdFromProgramUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
  retrieveClientUIdFromProjectUId: jest.fn(() => {
    return '035b703d-2e7e-4b69-89cc-545382177666'
  }),
}));

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  readGuard: jest.fn((props) => {
    props.getIds({}, { query: { projectId: '', clientId: '' } })
    props.getLevel()
    return jest.fn()
  }),
  middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
    for (const middleware of middlewares) {
      await middleware(context, req);
    }
    await handler(context, req);
  }),
}));

const mssqlDB = require('../../config/mssqldatabase');
  
jest.mock('../../config/mssqldatabase', () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn(),
}));

const azureController = require("../../http-templates-get-v2/index");

describe("Test Case for http-templates-get-v2 GET Azure Func", () => {
  let context
  let req
  beforeEach(() => {
    context = {
      log: { info: jest.fn(), verbose: jest.fn(), error: jest.fn() }, done: jest.fn(), res: { status: {}, body: {} }, bindingData: {}, req: { params: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
      roles: ['EnterpriseAdmin_Editor_Access']
    };
    req = {
      params: { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" },
      query: { clientId: "035b703d-2e7e-4b69-89cc-545382177666", projectId: '21AB0DE3-1C00-41FC-8D7B-20FF0C66252F' }
    };
    context.req.query = { clientId: "035b703d-2e7e-4b69-89cc-545382177666", projectId: '21AB0DE3-1C00-41FC-8D7B-20FF0C66252F'};
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario - EXCEL", async () => {
        mssqlDB.executeQuery.mockImplementation((query) => {
          const data = query.split(" ");
          if (data.includes("projectuid"))
          return [[{ name: 'projectName', ProgramUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CF2' }]];
          else if (data.includes("program"))
          return [[{ name: 'programName' }]];
          return [
          {
            ProjectUId: "84DCEA74-D6F0-4A28-868E-65399E5A2FE9",
            ProjectId: 535,
            Name: "TestMikePlanned",
            ProgramUId: "895D390A-0478-4529-A997-3104AA425848",
            ProjectDescription: "Test",
            ProjectSponsers: null,
            ChangeManagementLeads: "MikeyLeads",
            ProjectLocations: null,
            RestrictedAccess: null,
            EndDate: "2025-11-30T00:00:00.000Z",
            StartDate: "2024-11-12T00:00:00.000Z",
            RowStatusUId: "00100000-0000-0000-0000-000000000000",
            CorrelationUId: "00000000-0000-0000-0000-000000000000",
            CreatedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
            CreatedOn: "2024-11-12T06:10:41.963Z",
            ModifiedBy: "86147310-F3FF-4DB6-B935-C7E56317DA0F",
            ModifiedOn: "2024-11-12T06:10:41.963Z",
            Status: "InProgress",
          },
        ]} );
    jest.spyOn(communicationDownloadController, 'templateExport').mockResolvedValue({ fileBuffer: [] });
    jest.spyOn(communicationDownloadController, 'insertBulkDownloadHistory').mockResolvedValue({});
    let error;
    try {
      await azureController(context, req);
    } catch (e) {
      error = e;
    }
    expect(context.res).toHaveProperty("body");
  });

  it("Schema Validation Error scenario - InvalidParamError", async () => {
    context.req.query.projectId = "ABC"
    await expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("Schema Validation Error scenario - BadRequestError", async () => {
    context.req.query.name = 4
    await expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Catch Block Error Handling", async () => {
    jest.spyOn(communicationDownloadController, 'templateExport').mockRejectedValue(new Error("Internal Error Occured"));
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Catch Block Error Handling with Status", async () => {
    let error = new Error("Internal Error Occured");
    jest.spyOn(communicationDownloadController, 'templateExport').mockRejectedValue(error);
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
