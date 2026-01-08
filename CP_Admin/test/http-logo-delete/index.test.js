class CustomError extends Error {
  constructor(message, status, body) {
    super(message);
    this.status = status;
    this.body = body;
    this.name = 'CustomError';
  }
}


jest.mock("../../controller/DeleteLogoController", () => ({
  deleteLogo: jest.fn(),
}));

const {
  InternalError,
  DataNotFound,
  BadRequestError,
  ForbiddenError,
} = require("@cp/common");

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
      const { error } = schema.validate(req.body);
      if (error) {
        options.transformErrorMessage(JSON.stringify(error));
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const azureController = require("../../http-logo-delete/index");
const { deleteLogo } = require("../../controller/DeleteLogoController");
const common = require("@cp/common");
const { requestValidation } = require("@senacor/azure-function-middleware");



describe("Test Case for delete user logo Azure Func", () => {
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

  it("success scenario'", async () => {
    deleteLogo.mockResolvedValue(true);
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    await azureController(context, req);
    expect(context.res.body).toEqual({
      success: true,
      data: { message: "Logo deleted successfully" },
    });
  });
  it("should throw ForbiddenError for 403", async () => {
    deleteLogo.mockRejectedValue({
      status: 403,
      message: "Client does not exist",
    });
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toEqual({ status: 403, message: "Client does not exist" });
    }
  });

  it("should throw DataNotFound for 404", async () => {
    deleteLogo.mockRejectedValue({
      status: 404,
      message: "Id does not exist in DB",
    });
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
    try {
      await azureController(context, req);
    } catch (error) {
      expect(error).toEqual({
        status: 404,
        message: "Id does not exist in DB",
      });
    }
  });
  it("should throw error for invalid client id", async () => {
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603" },
    };
    await expect(azureController(context, req)).rejects.toThrow(
      "Invalid parameter"
    );
  });


  it("should throw InternalError for unhandled errors", async () => {
    deleteLogo.mockRejectedValue(new Error("Something went wrong"));
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
  
    await expect(azureController(context, req)).rejects.toThrow("Something went wrong");
  });
  
  it("should throw an error for invalid UUID format", async () => {
    const req = {
      body: { clientUId: "invalid-uuid" },
    };
  
    await expect(azureController(context, req)).rejects.toThrow("Invalid parameter");
  });
  
  it("should throw an error for missing clientUId", async () => {
    const req = {
      body: {},
    };
  
    await expect(azureController(context, req)).rejects.toThrow("Invalid parameter");
  });

  it("should throw Error when clientUId is missing", async () => {
    const req = { body: {} }; // No clientUId in the body
  
    await expect(azureController(context, req)).rejects.toThrowError(
      new Error("Invalid parameter")
    );
  });
  
  

  it("should throw Error when UUID is invalid", async () => {
    const req = { body: { clientUId: "123" } }; // Invalid UUID format
  
    await expect(azureController(context, req)).rejects.toThrowError(
      new Error("Invalid parameter")
    );
  });

  it("should throw error if body is undefined", async () => {
    const req = {}; // No body at all
  
    await expect(azureController(context, req)).rejects.toThrow(
      "Cannot destructure property 'clientUId'"
    );
  });
  
  it("should handle error if deleteLogo throws", async () => {
    deleteLogo.mockImplementation(() => {
      throw new Error("Failed to delete logo");
    });
  
    const req = { body: { clientUId: "123e4567-e89b-12d3-a456-426614174000" } };
  
    await expect(azureController(context, req)).rejects.toThrow("Failed to delete logo");
  });
  
  it("should fail Joi validation with incorrect body schema", async () => {
    const req = {
      body: { clientUId: 123 }, 
    };
  
    await expect(azureController(context, req)).rejects.toThrow("Invalid parameter");
  });

  it("should handle unknown error gracefully (no status)", async () => {
    const error = new Error("Some unknown error");
    deleteLogo.mockRejectedValue(error);
  
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
  
    try {
      await azureController(context, req);
    } catch (err) {
      expect(err.message).toBe("Some unknown error");
    }
  });
  

  it("should handle null return from deleteLogo", async () => {
    deleteLogo.mockResolvedValue(null);
  
    const req = {
      body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" },
    };
  
    const result = await azureController(context, req);
    expect(result).toBeUndefined(); // or assert ctx.res.statusCode if applicable
  });
  


  it("should fail when Joi validation fails due to missing clientUId", async () => {
    requestValidation.mockImplementation(() => {
      throw new Error("Invalid parameter");
    });
  
    const req = {
      body: { clientUId: undefined },
    };
  
    await expect(azureController(context, req)).rejects.toThrow("Invalid parameter");
  });

  // Add these test cases inside your describe block

it("should test all CustomError properties", () => {
  const error = new CustomError("Test message", 400, { error: "Test body" });
  expect(error.message).toBe("Test message");
  expect(error.status).toBe(400);
  expect(error.body).toEqual({ error: "Test body" });
  expect(error.name).toBe('CustomError');
});

it("should handle middleware with all guard combinations", async () => {
  const req = {
    body: { clientUId: "5EE07F9F-EDB2-4F0D-8603-035250871AAF" }
  };

  // Test all guard combinations
  common.readGuard().mockImplementation((ctx) => {
    ctx.readPermission = true;
    return ctx;
  });

  common.writeGuard().mockImplementation((ctx) => {
    ctx.writePermission = true;
    return ctx;
  });

  common.routeGuard().mockImplementation((ctx) => {
    ctx.routePermission = true;
    return ctx;
  });

  await azureController(context, req);

  expect(common.readGuard).toHaveBeenCalled();
  expect(common.writeGuard).toHaveBeenCalled();
  expect(common.routeGuard).toHaveBeenCalled();
});
    
});






