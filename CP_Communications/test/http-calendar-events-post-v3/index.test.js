jest.mock("../../controller/ReadCommunicationsController", () => ({
  getReadCommunicationsV3: jest.fn(),
}));

const { InternalError, BadRequestError } = require("@cp/common");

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
      const { error } = schema.validate({
        id: req.body.id,
        level: req.body.level,
        month: req.body.month,
      });
      if (error) {
        options.transformErrorMessage(error.details[0].type === "any.only" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

const {
  getReadCommunicationsV3,
} = require("../../controller/ReadCommunicationsController");
const azureController = require("../../http-calendar-events-post-v3/index");
const NotFoundError = require("@cp/common/src/errors/not-found");
const { name } = require("xlsx-populate/lib/RichText");

describe("Test Case for ReadCommunications(http-calendar-events-post-v3) Azure Func", () => {
  let context;
  let req;
  beforeEach(() => {
    req = {
      body: {
        month: 6,
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: "PROGRAM",
        year: 2024,
        workstreamIds: "WFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level04Ids: "SFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        location1Ids: "L1B0E522-BDD3-4264-B9B5-0E031D43A31B",
        location2Ids: "L2B0E522-BDD3-4264-B9B5-0E031D43A31B",
        location3Ids: "L3B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel1Ids: "B1B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel2Ids: "B2B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel3Ids: "B3B0E522-BDD3-4264-B9B5-0E031D43A31B"
      },
    };
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['Organization_Editor_Access']
    };
    context.req.params = {
      programId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
  });
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario Null Body", async () => {
    getReadCommunicationsV3.mockResolvedValue("No records available!!");
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body.data).toEqual("No records available!!");
  });

  it("Success Scenario month in req - PROGRAM", async () => {
    getReadCommunicationsV3.mockResolvedValue([
      {
        id: "65030487-19EE-4D5A-BA82-00B74EFF3340",
        title: "Comm46_1",
        description: "Comm46 is required",
        status: "Not Started",
        startDate: "2024-01-20",
        endDate: "2024-08-10",
        extendedProps: [
          {
            channel: "Email",
            content: ["Audio", "Townhall"],
            owner: ["Comms Team"],
            frequency: "Daily",
            level04Ids: ["8E7388E9-05DE-4DB4-8CE4-1A2469486C92"],
            changeImpactIds: ["DE62B6B2-3EDE-4EF5-BE72-019D0D365DC2"],
            priority: "Yes",
            approver: "Stephanie Jamison",
            sender: "Comms Team",
            locationIds: ["54CAA078-60E5-4725-8DF9-A6E6A033EE37"],
            workstreams: [
              {
                name: "Operations",
                id: "30A46A83-4093-4D3B-AC6C-2CD3A997244A",
              },
            ],
            internalOrExternal: "Internal",
            legalContact: "No",
            languageIds: ["DE62B6B2-3EDE-4EF5-BE72-019D0D365DC2"],
            contentSources: "ContentSources is required",
            engagementLevel: 25,
          },
        ],
      },
    ]);

    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toHaveLength(1);
  });

  it("Success Scenario month in req - PROJECT", async () => {
    getReadCommunicationsV3.mockResolvedValue([
      {
        id: "65030487-19EE-4D5A-BA82-00B74EFF3340",
        title: "Comm46_1",
        description: "Comm46 is required",
        status: "Not Started",
        startDate: "2024-01-20",
        endDate: "2024-08-10",
        extendedProps: [
          {
            channel: "Email",
            content: ["Audio", "Townhall"],
            owner: ["Comms Team"],
            frequency: "Daily",
            level04Ids: ["8E7388E9-05DE-4DB4-8CE4-1A2469486C92"],
            changeImpactIds: ["DE62B6B2-3EDE-4EF5-BE72-019D0D365DC2"],
            priority: "Yes",
            approver: "Stephanie Jamison",
            sender: "Comms Team",
            location1Ids: ["54CAA078-60E5-4725-8DF9-A6E6A033EE37"],
            workstreams: [
              {
                name: "Operations",
                id: "30A46A83-4093-4D3B-AC6C-2CD3A997244A",
              },
            ],
            internalOrExternal: "Internal",
            legalContact: "No",
            languageIds: ["DE62B6B2-3EDE-4EF5-BE72-019D0D365DC2"],
            contentSources: "ContentSources is required",
            engagementLevel: 25,
          },
        ],
      },
    ]);
    req.body.level = "PROJECT"
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toHaveLength(1);
  });

  it("Success Scenario month not in req", async () => {
    getReadCommunicationsV3.mockResolvedValue([
      {
        id: "65030487-19EE-4D5A-BA82-00B74EFF3340",
        title: "Comm46_1",
        description: "Comm46 is required",
        status: "Not Started",
        startDate: "2024-01-20",
        endDate: "2024-08-10",
        extendedProps: [
          {
            channel: "Email",
            content: ["Audio", "Townhall"],
            owner: ["Comms Team"],
            frequency: "Daily",
            level04Ids: ["8E7388E9-05DE-4DB4-8CE4-1A2469486C92"],
            changeImpactIds: ["DE62B6B2-3EDE-4EF5-BE72-019D0D365DC2"],
            priority: "Yes",
            approver: "Stephanie Jamison",
            sender: "Comms Team",
            locationIds: ["54CAA078-60E5-4725-8DF9-A6E6A033EE37"],
            workstreams: [
              {
                name: "Operations",
                id: "30A46A83-4093-4D3B-AC6C-2CD3A997244A",
              },
            ],
            internalOrExternal: "Internal",
            legalContact: "No",
            languageIds: ["DE62B6B2-3EDE-4EF5-BE72-019D0D365DC2"],
            contentSources: "ContentSources is required",
            engagementLevel: 25,
          },
        ],
      },
    ]);
    req = {
      body: {
        id: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level: "PROGRAM",
        workstreamIds: "WFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        level04Ids: "SFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        location1Ids: "L1B0E522-BDD3-4264-B9B5-0E031D43A31B",
        location2Ids: "L2B0E522-BDD3-4264-B9B5-0E031D43A31B",
        location3Ids: "L3B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel1Ids: "B1B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel2Ids: "B2B0E522-BDD3-4264-B9B5-0E031D43A31B",
        businessProcessLevel3Ids: "B3B0E522-BDD3-4264-B9B5-0E031D43A31B"
      },
    };
    req.params = { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" };
    await azureController(context, req);
    expect(context.res).toHaveProperty("body");
    expect(context.res.body).toHaveProperty("success", true);
    expect(context.res.body).toHaveProperty("data");
    expect(context.res.body.data).toHaveLength(1);
  });

  it("Schema Error scenario1", async () => {
    req.body.id = 1;
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario2", async () => {
    getReadCommunicationsV3.mockRejectedValue(Error);
    expect(azureController(context, req)).rejects.toThrow(InternalError);
  });

  it("Schema Error scenario3", async () => {
    req.body.month = "X";
    expect(azureController(context, req)).rejects.toThrow(BadRequestError);
  });

  it("Schema Error scenario4", async () => {
    let error = new Error();
    error.status = 404
    getReadCommunicationsV3.mockRejectedValue(error);
    expect(azureController(context, req)).rejects.toThrow(NotFoundError);
  });
});
