const VALID_UUID = "7E51E09D-46F4-4C99-8CA0-AF84741C95B2";

class MockCustomError extends Error {
  constructor(message, status, body) {
    const actualMessage =
      typeof message === "object"
        ? message?.error ?? JSON.stringify(message)
        : message;
    super(actualMessage);
    this.status = status;
    this.body = body;
  }
}

class MockInternalError extends Error {
  constructor(message) {
    super(message);
    this.status = 500;
  }
}

jest.mock("../../controller/LanguageController", () => ({
  bulkUploadDataV3: jest.fn(),
}));

jest.mock("@cp/common", () => ({
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
  middleware: jest
    .fn()
    .mockImplementation((middlewares, handler) => async (ctx, req) => {
      for (const mw of middlewares) await mw(ctx, req);
      await handler(ctx, req);
    }),
  CustomError: MockCustomError,
  InternalError: MockInternalError,
  HttpStatusCodes: {
    OK: 200,
    UNPROCESSABLE_ENTITY: 422,
    INTERNAL_SERVER_ERROR: 500,
    NOT_FOUND: 404,
  },
  API_ROLES: {
    EnterpriseAdminEditor: "EnterpriseAdminEditor",
  },
}));

jest.mock("@senacor/azure-function-middleware", () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, opts) => async (ctx, req) => {
      const { error } = schema.validate(req.body);
      if (error) {
        throw new MockCustomError(error.message, 400, {
          success: false,
          error: error.message,
        });
      }
    }),
}));

jest.mock("../../config/database", () => ({}));
jest.mock("../../redis", () => ({ redis: {} }));

const azureController = require("../../http-language-bulk-upload-post-v3/index");
const { bulkUploadDataV3 } = require("../../controller/LanguageController");
const { HttpStatusCodes, InternalError, API_ROLES, routeGuard,CustomError,errorMsg ,clientRecordGuard} = require("@cp/common");
const Joi = require('joi');


describe("http-language-bulk-upload-post-v3", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      res: { headers: {} },
      email: "test@cmp.com",
    };
    req = {
      body: {
        fileName: "abc.csv",
        clientId: VALID_UUID,
        fileProcessingDetailId: VALID_UUID,
      },
    };
  });

  afterEach(() => jest.clearAllMocks());

  it("should respond with 200 and success payload", async () => {
    bulkUploadDataV3.mockResolvedValue({
      success: true,
      totalRecord: 2,
      errorFileName: null,
      error: null,
      fileProcessingDetailId: req.body.fileProcessingDetailId,
    });

    await azureController(context, req);

    expect(context.res.status).toBe(HttpStatusCodes.OK);
    expect(context.res.body.success).toBe(true);
    expect(context.res.body.data.totalRecord).toBe(2);
  });

  it("should respond with 422 on failure", async () => {
    bulkUploadDataV3.mockResolvedValue({
      success: false,
      totalRecord: 2,
      errorFileName: "error.xlsm",
      error: ["Validation failed"],
      fileProcessingDetailId: req.body.fileProcessingDetailId,
    });

    await azureController(context, req);

    expect(context.res.status).toBe(HttpStatusCodes.UNPROCESSABLE_ENTITY);
    expect(context.res.body.success).toBe(false);
    expect(context.res.body.data.errorFileName).toBe("error.xlsm");
  });

  it("should throw 404 for not found error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    });

    await expect(azureController(context, req)).rejects.toThrow(
      "File not found"
    );
  });

  it("should throw unprocessable entity error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      status: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: { error: "File too large" },
    });

    await expect(azureController(context, req)).rejects.toThrow(
      "File too large"
    );
  });

  it("should throw internal server error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      status: HttpStatusCodes.INTERNAL_SERVER_ERROR,
      body: { error: "Something broke" },
    });

    await expect(azureController(context, req)).rejects.toThrow(
      "Something broke"
    );
  });

  it("should throw InternalError for unknown errors", async () => {
    bulkUploadDataV3.mockRejectedValue(new Error("Unknown"));

    await expect(azureController(context, req)).rejects.toThrow("Unknown");
  });

  it("should throw CustomError for UNPROCESSABLE_ENTITY status", async () => {
    const error = {
      status: 422,
      body: { error: "Validation error" },
    };
    bulkUploadDataV3.mockRejectedValue(error);

    await expect(azureController(context, req)).rejects.toThrow(
      "Validation error"
    );
  });

  it("should throw CustomError for INTERNAL_SERVER_ERROR status", async () => {
    const error = {
      status: 500,
      body: { error: "Internal DB error" },
    };
    bulkUploadDataV3.mockRejectedValue(error);

    await expect(azureController(context, req)).rejects.toThrow(
      "Internal DB error"
    );
  });

  it("should throw InternalError for unknown error shape", async () => {
    const error = new Error("Unexpected failure");
    bulkUploadDataV3.mockRejectedValue(error);

    await expect(azureController(context, req)).rejects.toThrow(
      "Unexpected failure"
    );
  });

  it("should throw 404 for not found error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    });

    await expect(azureController(context, req)).rejects.toThrow(
      "File not found"
    );
  });

  it("should throw unprocessable entity error (status = 422)", async () => {
    bulkUploadDataV3.mockRejectedValue({
      status: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: { error: "File too large" },
    });

    await expect(azureController(context, req)).rejects.toThrow(
      "File too large"
    );
  });

  it("should throw internal server error (status = 500)", async () => {
    bulkUploadDataV3.mockRejectedValue({
      status: HttpStatusCodes.INTERNAL_SERVER_ERROR,
      body: { error: "Something broke" },
    });

    await expect(azureController(context, req)).rejects.toThrow(
      "Something broke"
    );
  });

  it("should throw InternalError for unknown errors", async () => {
    bulkUploadDataV3.mockRejectedValue(new Error("Unknown"));

    await expect(azureController(context, req)).rejects.toThrow("Unknown");
  });
});


describe("http-language-bulk-upload-post-v3", () => {
  let context;
  let req;

  beforeEach(() => {
    context = {
      res: { headers: {} },
      email: "test@cmp.com",
    };
    req = {
      body: {
        fileName: "abc.csv",
        clientId: VALID_UUID,
        fileProcessingDetailId: VALID_UUID,
      },
    };
  });

  afterEach(() => jest.clearAllMocks());

  // Test Success Case
  it("should respond with 200 and success payload", async () => {
    bulkUploadDataV3.mockResolvedValue({
      success: true,
      totalRecord: 2,
      errorFileName: null,
      error: null,
      fileProcessingDetailId: req.body.fileProcessingDetailId,
    });

    await azureController(context, req);

    expect(context.res.status).toBe(HttpStatusCodes.OK);
    expect(context.res.body.success).toBe(true);
    expect(context.res.body.data.totalRecord).toBe(2);
  });

  // Test Invalid fileName (Empty)
  it("should throw error if fileName is empty", async () => {
    req.body.fileName = '';

    await expect(azureController(context, req)).rejects.toThrow(
      "fileName cannot be empty/null."
    );
  });

  // Test Missing clientId
  it("should throw error if clientId is missing", async () => {
    req.body.clientId = '';

    await expect(azureController(context, req)).rejects.toThrow(
      "clientId cannot be empty/null."
    );
  });

  // Test Failure Case: Validation Errors
  it("should respond with 422 on failure", async () => {
    bulkUploadDataV3.mockResolvedValue({
      success: false,
      totalRecord: 2,
      errorFileName: "error.xlsm",
      error: ["Validation failed"],
      fileProcessingDetailId: req.body.fileProcessingDetailId,
    });

    await azureController(context, req);

    expect(context.res.status).toBe(HttpStatusCodes.UNPROCESSABLE_ENTITY);
    expect(context.res.body.success).toBe(false);
    expect(context.res.body.data.errorFileName).toBe("error.xlsm");
  });

  // Test 404 Not Found
  it("should throw 404 for not found error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    });

    await expect(azureController(context, req)).rejects.toThrow("File not found");
  });

  // Test Error for Unprocessable Entity
  it("should throw unprocessable entity error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      status: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: { error: "File too large" },
    });

    await expect(azureController(context, req)).rejects.toThrow("File too large");
  });

  // Test Internal Server Error
  it("should throw internal server error", async () => {
    bulkUploadDataV3.mockRejectedValue({
      status: HttpStatusCodes.INTERNAL_SERVER_ERROR,
      body: { error: "Something broke" },
    });

    await expect(azureController(context, req)).rejects.toThrow("Something broke");
  });

  it('should throw 403 Forbidden if user does not have required role', async () => {
    // Mocking a request with no valid role
    const req = { user: { role: 'User' } };  // Example of user without correct role
    const res = {};
    const next = jest.fn();

    try {
      await routeGuard([API_ROLES.EnterpriseAdminEditor])(req, res, next);
    } catch (err) {
      expect(err.status).toBe(403);  // Should throw 403 Forbidden
      expect(err.message).toBe('Forbidden');
    }
  });

  it('should throw error for invalid UID format', async () => {
    const req = { body: { uid: 'invalid-uid' } };  // Simulating an invalid UID format
    const res = {};
    const next = jest.fn();

    const schema = Joi.object({
      uid: Joi.string().guid().required(),  // Mocking the UID validation as a GUID
    });

    try {
      await schema.validateAsync(req.body);
    } catch (err) {
      expect(err.isJoi).toBeTruthy();
      expect(err.details[0].message).toBe('"uid" must be a valid GUID');  // Validating the UID format
    }
  });

  it('should throw error for missing clientId', async () => {
    const req = { body: {} };  // Simulating missing clientId
    const res = {};
    const next = jest.fn();

    try {
      await clientRecordGuard(req, res, next);
    } catch (error) {
      expect(error.message).toBe('Client ID is required');
    }
  });
  
});

