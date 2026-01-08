jest.mock("../../controller/StakeholderAnalysisController", () => ({
    getStakeholderPrioritizationV3: jest.fn()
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
  
const { InternalError, BadRequestError , ForbiddenError} = require("@cp/common");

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
    middleware: jest.fn().mockImplementation((middlewares, handler) => async (context, req) => {
        for (const middleware of middlewares) {
        await middleware(context, req);
        }
        await handler(context, req);
    }),
}));
  
jest.mock('@senacor/azure-function-middleware', () => ({
    requestValidation: jest.fn().mockImplementation((schema, options) => async (context, req) => {
        const { error } = schema.validate({
        id: context.req.body.id,
        level: context.req.body.level,
        });
        if (error) {
         options.transformErrorMessage(error.details[0].type === "any.only" ? error.details[0].message : [error]);
        }
        if (options && options.extractValidationContentFromRequest) {
         options.extractValidationContentFromRequest(context, req);
        }
    })
}));
  
  const { getStakeholderPrioritizationV3 } = require("../../controller/StakeholderAnalysisController");
  const azureController = require("../../http-prioritizations-post-v3/index");
  const InvalidParamsError = require("@cp/common/src/errors/invalid-params");
  
  describe("http-prioritizations-post-v3", () => {
    let context
    let req
    beforeEach(() => {
      req = {
        body: {
          id: "B321B585-F91E-4923-8530-1DFF1B193E87",
          workstreamIds: [],
          level04Ids: [],
          location1Ids: [],
          location2Ids: [],
          location3Ids: [],
          level: "PROGRAM",
          bph1Ids: [],
          bph2Ids: [],
          bph3Ids: []
        },
        params: { clientUId: '035b703d-2e7e-4b69-89cc-545382177666' }
      }
  
      context = {
        log: jest.fn(), done: jest.fn(), res: { status: {}, body: {} }, bindingData: {}, req: { body: {}, params: {} },
        clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
        roles: ['Organization_Editor_Access']
      };
      context.req.body = {
        id: "B321B585-F91E-4923-8530-1DFF1B193E87",
        workstreamIds: [],
        level04Ids: [],
        location1Ids: [],
        location2Ids: [],
        location3Ids: [],
        level: "PROGRAM",
        bph1Ids: [],
        bph2Ids: [],
        bph3Ids: []
      }
    });
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it("Success Scenario Null Body", async () => {
      getStakeholderPrioritizationV3.mockResolvedValue("No records available!!");
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body.data).toEqual(null);
    });
  
    it("Success Scenario Not Null Response _ PROGRAM", async () => {
      getStakeholderPrioritizationV3.mockResolvedValue({
        "dataByLevel01": [
            {
                "id": "2AE46C54-B9E0-494C-BB99-28585F8B9426",
                "name": "Business Process Teams",
                "estimateNumberOfEmployees": "[501-2000]",
                "impact": 2.67,
                "influenceLevel": 2,
                "averageCategoryScore": {
                    "peopleAvg": 2.73,
                    "processAvg": 3.28,
                    "technologyAvg": 2.26,
                    "personaIds": null,
                    "personaGroup": null
                },
                "attentionScore": 0.89
            }
        ],
        "dataByLevel02": [
            {
                "id": "E62BE28E-6D58-4C3A-8648-8E3EF8719CF4",
                "name": "Change Lead",
                "estimateNumberOfEmployees": "[2001-5000]",
                "impact": 3.67,
                "influenceLevel": 3,
                "averageCategoryScore": {
                    "peopleAvg": 2,
                    "processAvg": 5,
                    "technologyAvg": 4,
                    "personaIds": null,
                    "personaGroup": null
                },
                "attentionScore": 1.44
            }
        ],
        "dataByLevel03": [
            {
                "id": "B04753AE-4528-4CD5-B110-9F4F2FF46824",
                "name": "Accounting",
                "estimateNumberOfEmployees": "5001+",
                "impact": 3.33,
                "influenceLevel": 2,
                "averageCategoryScore": {
                    "peopleAvg": 3,
                    "processAvg": 3.75,
                    "technologyAvg": 3.25,
                    "personaIds": null,
                    "personaGroup": null
                },
                "attentionScore": 1.16
            }
        ],
        "dataByLevel04": null,
        "dataByPersona": null
    });
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body.data).toHaveProperty("dataByLevel01")
      expect(context.res.body.data.dataByLevel01[0]).toHaveProperty("influenceLevel")
    });
  
    it("Success Scenario Not Null Response - PROJECT", async () => {
      req.body.level = 'PROJECT'
      req.body.workstreamIds = ['AFY703d-2e7e-4b69-89cc-545382177666']
      getStakeholderPrioritizationV3.mockResolvedValue({
        "dataByLevel01": null,
        "dataByLevel02": null,
        "dataByLevel03": null,
        "dataByLevel04": [
            {
                "id": "B04753AE-4528-4CD5-B110-9F4F2FF46824",
                "name": "Accounting",
                "estimateNumberOfEmployees": "5001+",
                "impact": 3.33,
                "influenceLevel": 2,
                "averageCategoryScore": {
                    "peopleAvg": 3,
                    "processAvg": 3.75,
                    "technologyAvg": 3.25,
                    "personaIds": "B04753AE-4528-4CD5-B110-9F4F2FF46824",
                    "personaGroup": "Data Item"
                },
                "attentionScore": 1.16
            }
        ],
        "dataByPersona": []
    })

      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body.data).toHaveProperty("dataByLevel04")
      expect(context.res.body.data.dataByLevel04[0]).toHaveProperty("influenceLevel")    
    });
  
    it("Schema Error scenario Bad Request", async () => {
      context.req.body.id = 4
      await expect(azureController(context, req)).rejects.toThrow(BadRequestError);
    });
  
    it("Schema Error scenario Invalid Params", async () => {
      context.req.body.level = null
      await expect(azureController(context, req)).rejects.toThrow(InvalidParamsError);
    });
  
    it("Catch Block Error Handling no Status", async () => {
      getStakeholderPrioritizationV3.mockRejectedValue(new Error("Internal Error Occured"));
      await expect(azureController(context, req)).rejects.toThrow(InternalError);
    });
  
  });