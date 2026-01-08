const {
  InternalError,
  DataNotFound,
  IDS_LEVEL,
  BadRequestError,
} = require("@cp/common");
const handler = require("../../http-business-process-hierarchy-template-get-v2/index");
const {
  getBPHDownloadData,
  templateExportv2,
  insertBusinessProcessHierarchyBulkDownloadHistory,
} = require("../../controller/BusinessProcessHierarchyController");
const { InvalidParamError } = require("@cp/common/src/errors");
const sequelize = require("../../config/mockSequelize");
const {
  contentTypeFile,
} = require("../../http-business-process-hierarchy-template-get/index");
const { BPHTemplateName } = require("../../config/constant");

jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    literal: jest.fn(),
    fn: jest.fn(),
    define: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
  };
});

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  auth: jest.fn((ctx) => {
    ctx.email = "johndoe@cmp.com";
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
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

jest.mock("../../controller/BusinessProcessHierarchyController", () => ({
  ...jest.requireActual("../../controller/BusinessProcessHierarchyController"),
  getBPHDownloadData: jest.fn(() => ({})),
  templateExportv2: jest.fn(() => Buffer.from(Buffer.from("template"))),
  insertBusinessProcessHierarchyBulkDownloadHistory: jest.fn(),
}));

describe("http-business-process-hierarchy-template-gett", () => {
  let context, req;

  beforeEach(() => {
    req = {
      query: {
        clientId: "70247FCD-7ABC-41E2-8C33-81A8158BD714",
        queryType: "raw",
      },
    };

    context = {
      req,
      res: {},
      userInfoUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2",
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("success scenario for raw data", async () => {
    await handler(context, req);

    expect(getBPHDownloadData).toHaveBeenCalledWith(req.query.clientId);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
  });

  it("should set the correct headers1 for EXCEL query type", async () => {
    req.query.queryType = "excel";
    sequelize.query.mockResolvedValue([[{ Name: "Test Client" }]]);

    await contentTypeFile(context);

    expect(context.res.headers["Content-Type"]).toBe(
      "application/vnd.ms-excel"
    );
    expect(context.res.headers["Content-Disposition"]).toContain(
      "Test-Client.xlsm"
    );
  });

  it("should throw 404 when id is not found", async () => {
    getBPHDownloadData.mockRejectedValue(new DataNotFound());
    await expect(handler(context, req)).rejects.toThrow(DataNotFound);
  });

  it("should throw 500 when error is unknown", async () => {
    getBPHDownloadData.mockRejectedValue(new Error());
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("should throw 422 when passed invalid clientId data type", async () => {
    req.query.clientId = 123;
    await expect(handler(context, req)).rejects.toThrow(InvalidParamError);
  });
  it("success scenario for excel download", async () => {
    req.query.queryType = "excel";
    const buffer = Buffer.from("Excel file content");
    templateExportv2.mockResolvedValue(buffer);

    await handler(context, req);

    expect(templateExportv2).toHaveBeenCalledWith(req.query.clientId);
    expect(
      insertBusinessProcessHierarchyBulkDownloadHistory
    ).toHaveBeenCalledWith(
      req.query.clientId,
      expect.any(String), // Or use BulkHistoryType.BusinessProcessHierarchy
      expect.any(String), // Or use TransactionType.Download
      context.userInfoUId
    );
    expect(context.res.body).toBe(buffer);
  });

  it("should correctly generate filename with client name and BPH template name", async () => {
    req.query.queryType = "excel";
    sequelize.query.mockResolvedValue([[{ Name: "Fancy Client" }]]);

    await contentTypeFile(context);

    const contentDisposition = context.res.headers["Content-Disposition"];
    const filename = contentDisposition.split("filename=")[1];
    expect(filename).toBe("Business-Process-Hierarchy-Fancy-Client.xlsm");
  });
  it("should call sequelize query with correct parameters", async () => {
    req.query.queryType = "excel";
    req.query.clientId = "some-client-id";
    await contentTypeFile(context);

    expect(sequelize.query).toHaveBeenCalledWith(
      expect.stringContaining("SELECT Name FROM Client"),
      expect.objectContaining({
        replacements: expect.objectContaining({
          clientId: "some-client-id",
          rowStatusUId: "00100000-0000-0000-0000-000000000000",
        }),
      })
    );
  });
  it("should call sequelize query with correct parameters", async () => {
    req.query.queryType = "excel";
    req.query.clientId = "some-client-id";
    await contentTypeFile(context);

    expect(sequelize.query).toHaveBeenCalledWith(
      expect.stringContaining("SELECT Name FROM Client"),
      expect.objectContaining({
        replacements: expect.objectContaining({
          clientId: "some-client-id",
          rowStatusUId: "00100000-0000-0000-0000-000000000000",
        }),
      })
    );
  });
});
