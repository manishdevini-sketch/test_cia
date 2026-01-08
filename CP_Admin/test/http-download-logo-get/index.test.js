jest.mock("../../controller/DownloadLogoController", () => ({
  downloadLogo: jest.fn(),
}));

const { InternalError, DataNotFound, ForbiddenError } = require("@cp/common");

jest.mock("../../config/database", () => require("../../config/mockSequelize"));

jest.mock("@cp/common", () => ({
  ...jest.requireActual("@cp/common"),
  auth: jest.fn((ctx) => {
    (ctx.email = "johndoe@cmp.com"),
      (ctx.clientId = "7E51E09D-46F4-4C99-8CA0-AF84741C95B2");
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((ctx) => {
    ctx.roles = [
      {
        UserInfoUId: "QWB0E522-BDD3-4264-B9B5-0E031D43A31A",
        ClientUId: "ERB0E522-BDD3-4264-B9B5-0E031D43A34B",
      },
    ];
    ctx.userInfoUId = "QWB0E522-BDD3-4264-B9B5-0E031D43A31A";
    ctx.clientUId = "ERB0E522-BDD3-4264-B9B5-0E031D43A34B";
    return ctx;
  }),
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
  decodeToken: jest.fn(),
  tokenAuthentication: jest.fn(),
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

const azureController = require("../../http-download-logo-get/index");
const { downloadLogo } = require("../../controller/DownloadLogoController");

describe("Test Case for download logo Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      bindingData: {},
      req: { query: {}, params: {} },
      userInfoUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
      clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF",
      roles: ["Organization_Editor_Access"],
      res: {
        setHeader: jest.fn(),
        status: jest.fn().mockReturnThis(),
        send: jest.fn(),
      },
    };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });
  it("should return logo on success", async () => {
    const mockLogoData = Buffer.from("image-data");
    downloadLogo.mockResolvedValue(mockLogoData);
    const req = {
      query: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    await azureController(context, req);
    expect(downloadLogo).toHaveBeenCalledWith(req.query.clientUId);
    expect(context.res.setHeader).toHaveBeenCalledWith(
      "Content-Type",
      "image/png"
    );
    expect(context.res.setHeader).toHaveBeenCalledWith(
      "Content-Disposition",
      "attachment"
    );
    expect(context.res.status).toHaveBeenCalledWith(200);
    expect(context.res.send).toHaveBeenCalledWith(mockLogoData);
  });

  it("should throw DataNotFound error for 404", async () => {
    downloadLogo.mockRejectedValue({ status: 404 });
    const req = {
      query: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    await expect(azureController(context, req)).rejects.toThrow(DataNotFound);
  });

  it("should throw ForbiddenError for 403", async () => {
    downloadLogo.mockRejectedValue({ status: 403 });
    const req = {
      query: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    await expect(azureController(context, req)).rejects.toThrow(ForbiddenError);
  });

  it("should throw InternalError for unexpected error", async () => {
    downloadLogo.mockRejectedValue(new Error("Something went wrong"));
    const req = {
      query: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    await expect(azureController(context, req)).rejects.toThrow(InternalError);
  });
});
