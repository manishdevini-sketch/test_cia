jest.mock("../../services/change-impact.service", () => ({
  getOverallCIScoresV2: jest.fn(),
  }));

  const { InternalError, BadRequestError, InvalidParamError } = require("@cp/common");

  jest.mock("../../config/database", () => require("../mock-sequelize"));
  
  jest.mock("@cp/common/src/middleware/auth", () =>
    jest.fn((ctx) => {
      ctx.email = "johndoe@cmp.com";
    })
  );

  jest.mock("@cp/common", () => ({
    ...jest.requireActual("@cp/common"),
    routeGuard: jest.fn(() => jest.fn()),
    //clientRecordGuard: jest.fn(() => jest.fn()),
    readGuard: jest.fn(() => jest.fn()),
    writeGuard: jest.fn(() => jest.fn()),
   // retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
    //retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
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
        const { error } = schema.validate(context.req.body);
        if (error) {
          options.transformErrorMessage(error.message);
        }
        if (options && options.extractValidationContentFromRequest) {
          options.extractValidationContentFromRequest(context, req);
        }
      }),
  }));

  jest.mock("@cp/common/src/auth-utils/retrieve-client-id", () => ({
    retrieveClientUIdFromProgramUId: jest.fn(() => {
      return '035b703d-2e7e-4b69-89cc-545382177666'
    }),
    retrieveClientUIdFromProjectUId: jest.fn(() => {
      return '035b703d-2e7e-4b69-89cc-545382177666'
    }),
  }));

  const azureController = require("../../http-summary-post_v3/index");
const { level } = require("../../config/constant");
const { getOverallCIScoresV2 } = require("../../services/change-impact.service");


  describe("Test Case for Overall CI Summary GET Azure Func", () => {
    let context;
    let req={};
    beforeEach(() => {
      context = {
        log: jest.fn(),
        log:{info:jest.fn()},
        done: jest.fn(),
        res: { status: {}, body: {} },
        bindingData: {},
        req: { params: {}, query: {} },
        clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
        roles: ['Organization_Editor_Access']
      };
      context.req.body = { ids: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B", level:"PROJECT" };
      req.params={clientUId: '035b703d-2e7e-4b69-89cc-545382177666'}
    });
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario", async () => {
      req.body={
        ids:"035b703d-2e7e-4b69-89cc-545382177666",
        level:"PROJECT"
      }
      
      getOverallCIScoresV2.mockResolvedValue([]);
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body).toHaveProperty("data");
    });

    //validate input null
    it("Success Scenario with all values", async () => {
      context.req.body={
        "ids": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        "level": "PROGRAM",
        "workstreamIds": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "level01Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "level02Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "level03Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "level04Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "location1Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "location2Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "location3Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "businessProcessLevel1Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "businessProcessLevel2Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ],
        "businessProcessLevel3Ids": [
          "3fa85f64-5717-4562-b3fc-2c963f66afa6"
        ]
      };
      getOverallCIScoresV2.mockResolvedValue([]);
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body).toHaveProperty("data");
    });

  
   
       it("Schema Error scenario: missing param", async () => {
      context.req.body = { id1: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B", level: "PROGRAM" };
      expect(azureController(context,req)).rejects.toThrow(BadRequestError);
    });

    it("Invalid params error", async () => {
      context.req.body = { ids: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B", level: 1 };
      expect(azureController(context,req)).rejects.toThrow(InvalidParamError);
    });

    it("Invalid params error 2", async () => {
      context.req.body = { ids: 1, level: 1 };
      expect(azureController(context,req)).rejects.toThrow(InvalidParamError);
    });

    it("Invalid params error 3", async () => {
      context.req.body = { ids: "BFB0E522-BDD3-4264-B9B5", level: 1 };
      expect(azureController(context,req)).rejects.toThrow(InvalidParamError);
    });

    it("Invalid params error 4", async () => {
      context.req.body = { ids: "BFB0E522BDD34264B9B5$#", level: 1 }; 
      expect(azureController(context, req)).rejects.toThrow(InvalidParamError);
  });


    it("Catch Block Error Handling", async () => {
      getOverallCIScoresV2.mockRejectedValue(new Error("Internal Error Occured"));
      expect(azureController(context,req)).rejects.toThrow(InternalError);
    });
  });
