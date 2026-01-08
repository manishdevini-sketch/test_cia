const { BadRequestError, InternalError } = require("@cp/common");
const handler = require("../../http-comm-bulk-delete");
const { deleteCommunicationV2 } = require('../../services/communications.service');
const { InvalidParamError, ForbiddenError, CustomError } = require("@cp/common/src/errors");

jest.mock("../../utils/invalidate-comm-template-download-cache", () => ({
  invalidateCommTemplateDownloadCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../utils/invalidate-sh-table-cache", () => ({
  invalidateSHTableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock("../../utils/invalidate-comms-table-cache", () => ({
  invalidateCommsTableCache: jest.fn().mockResolvedValue(true),
}));

jest.mock("../../utils/invalidate-filter-meta-data-cache", () => ({
  invalidateFilterMetadataCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}));

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock("../../services/communications.service", () => ({
  deleteCommunicationV2: jest.fn()
}));

jest.mock("../../config/database", () => require("../../config/mockSequelize"));
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
      SELECT: "select"
    },
    define: jest.fn(),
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
      const { error } = schema.validate(req.body);
      if (error) {
        options.transformErrorMessage(error.details[0].type === "string.base" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));
const {invalidateCommsTableCache} = require('../../utils/invalidate-comms-table-cache')

describe("http-communication-bulk-delete-v2", () => {
  let req;
  let context;
  
  beforeEach(() => {
    req = { 
      query: { 
        projectId: "645e4e8a-58ed-4c24-bec5-c6cf5efd755a", 
      },
      body: {
        communicationIds: [
        "17133CB3-EDC6-48D2-809C-01186976D4AB",
        "0781D8F7-482E-47D3-B84D-0207998FF3BD"
    ],
    level:"PROJECT",
    id:"645e4e8a-58ed-4c24-bec5-c6cf5efd755a", 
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
    req.body= {
      communicationIds: [
      "17133CB3-EDC6-48D2-809C-01186976D4AB",
      "0781D8F7-482E-47D3-B84D-0207998FF3BD"
  ],
  level:"PROJECT",
  id:"645e4e8a-58ed-4c24-bec5-c6cf5efd755a", 
    }
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

 
  it("success scenario", async () => {
    deleteCommunicationV2.mockResolvedValue([]);
    await handler(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toBeUndefined();
  });

  it("internal error scenario", async () => {
    deleteCommunicationV2.mockRejectedValue(new Error());
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("Bad request ids - joi validation", async () => {
    deleteCommunicationV2.mockRejectedValue(new Error());
    await expect(handler(context, req)).rejects.toThrow(InternalError);
  });

  it("custom error", async () => {
    deleteCommunicationV2.mockResolvedValue([{Error: '[{"status":403,"message":"Forbidden"}]'} ]);
    await expect(handler(context, req)).rejects.toThrow(ForbiddenError);
  });
 

});
