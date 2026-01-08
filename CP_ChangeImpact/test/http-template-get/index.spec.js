
jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn(),
  executeQuery: jest.fn(),
}));

const { BadRequestError, DataNotFound, InternalError,InvalidParamError,ForbiddenError,CustomError } = require("@cp/common");
const {
  getChangeImpactsData,
  templateExport,
  insertBulkDownloadHistory
} = require("../../controller/ChangeImpactDownloadController");
const handler = require("../../http-template-get");
const constant = require("../../config/constant");
const { context: defaultContext } = require("../defaults");

jest.mock("../../config/database", () => require("../mock-sequelize"));

jest.mock("../../controller/ChangeImpactDownloadController", () => {
  const originalModule = jest.requireActual(
    "../../controller/ChangeImpactDownloadController"
  );
  return {
    __esModule: true,
    ...originalModule,
    templateExport:jest.fn(),
    getChangeImpactsData: jest.fn(),
    insertBulkDownloadHistory: jest.fn()
  };
});

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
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
  AzureBlobService: jest.fn()
}))


jest.mock("@senacor/azure-function-middleware", () => ({
  ...jest.requireActual("@senacor/azure-function-middleware"),
  __esModule: true,
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate({
        ...req.query,
      });
      if (error) {
        options.transformErrorMessage(error.message);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const contentTypeFile = (ctx, res) => {
  const { queryType, projectName } = ctx.req.query;
  if (queryType === constant.TEMPLATE_QUERY_TYPE.EXCEL) {
    ctx.res.headers = {
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': `attachment; filename=ChangeImpacts_${projectName}.xlsm`,
    };
  }
};

describe("Test Case for http-template-get Azure Func", () => {
  let context;
  let req;

  beforeEach(() => {
    req = {
      query: {
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        queryType: "excel",
        level: "PROJECT",
        clientId:"BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        projectName:"test"
      },
    };
    context = { 
      ...defaultContext,
      req,
      res: {},
    };
    insertBulkDownloadHistory.mockResolvedValue()
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario for excel", async () => {
    templateExport.mockResolvedValue({fileBuffer:""})
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toEqual("");
  });

  it("Success Scenario for raw", async () => {
    req.query = {
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: constant.Ids_Level_Project,
    };
    
    getChangeImpactsData.mockResolvedValue([
      {
          "ChangeImpactID": "4AD248DF-79E3-44F1-A515-FCADB8326FDB",
          "Title": "Test1",
          "StartDate": "02/11/2023",
          "Level04": "Steering Chair",
          "Notes": "",
          "Location1": "Africa",
          "Location2": "Nigeria",
          "location3": "Abuja",
          "Workstreams": "",
          "PerceptionofChangePositive": null,
          "PerceptionofChangeNegative": null,
          "PerceptionofChangeNeutral": null,
          "PerceptionofChangeTBD": "Steering Chair",
          "ChangeSummary": "Conduct regular employee satisfaction surveys",
          "CurrentState": "Employee satisfaction is not regularly measured",
          "FutureState": "Regular employee satisfaction surveys will be conducted",
          "Owner": "IT Lead",
          "RiskLevel": "Low",
          "RiskLikelihood": "High",
          "EndDate": "07/24/2024",
          "ProjectDependencies": null,
          "DegreeofImpactPeople": "Very Low",
          "DegreeofImpactProcess": "High",
          "DegreeofImpactTechnology": "Low",
          "ProcessLevel1": "Procurement;Procurement",
          "ProcessLevel2": "Purchase Planning;Purchase Planning",
          "ProcessLevel3": "Procurement Schedule;Procurement Schedule"
      },
      {
          "ChangeImpactID": "31064186-9BF6-4EAF-BB41-F65B72453836",
          "Title": "Test2",
          "StartDate": "03/15/2024",
          "Level04": "System Admin",
          "Notes": null,
          "Location1": null,
          "Location2": null,
          "location3": null,
          "Workstreams": "",
          "PerceptionofChangePositive": null,
          "PerceptionofChangeNegative": null,
          "PerceptionofChangeNeutral": "System Admin",
          "PerceptionofChangeTBD": null,
          "ChangeSummary": "xyz",
          "CurrentState": "Legacy machines are outdated and time consuming",
          "FutureState": "People, process, technology enabled to support D2C",
          "Owner": "IT Lead",
          "RiskLevel": "Low",
          "RiskLikelihood": "Low",
          "EndDate": "",
          "ProjectDependencies": null,
          "DegreeofImpactPeople": "Medium",
          "DegreeofImpactProcess": "Medium",
          "DegreeofImpactTechnology": "Medium",
          "ProcessLevel1": null,
          "ProcessLevel2": null,
          "ProcessLevel3": null
      }]);

    await handler(context, req);

    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should throw invalid param error", async () => {
    req.query = {id:1};
    expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });

  it("should throw Bad Request error", async () => {
    req.query = {};
    expect(handler(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Error Scenario- data not found", async () => {
    templateExport.mockImplementation(()=>{
      throw new CustomError("Error while performing update in DB", 404, {
        status: false,
        error: "Error while performing update in DB",
      })
    });
  await expect(handler(context, req)).rejects.toThrow(DataNotFound)
  });

  it("Error Scenario- forbidden", async () => {
    templateExport.mockImplementation(()=>{
      throw new CustomError("Error while performing update in DB", 403, {
        status: false,
        error: "Error while performing update in DB",
      })
    });
  await expect(handler(context, req)).rejects.toThrow(ForbiddenError)
  });

  it("Error Scenario- custom error", async () => {
    templateExport.mockImplementation(()=>{
      throw new CustomError("Error while performing update in DB", 422, {
        status: false,
        error: "Error while performing update in DB",
      })
    });
  await expect(handler(context, req)).rejects.toThrow(CustomError)
  });

  it("Error Scenario- internal error", async () => {
    templateExport.mockImplementation(()=>{
      throw new CustomError("Error while performing update in DB", 400, {
        status: false,
        error: "Error while performing update in DB",
      })
    });
  await expect(handler(context, req)).rejects.toThrow(InternalError)
  });

  it("Content-Type header is set for excel", async () => {
    contentTypeFile(context, context.res);
    expect(context.res.headers).toEqual({
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': 'attachment; filename=ChangeImpacts_test.xlsm'
    });
  });

});
