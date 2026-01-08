jest.mock("../../controller/ChangeImpactsTableController", () => ({
    createChangeImpactV5: jest.fn(),
  }));
  
  const {
    InternalError,
    CustomError
  } = require("@cp/common");
  
  jest.mock("../../config/database", () => require("../mock-sequelize"));
  
  jest.mock("@cp/common/src/middleware/auth", () =>
    jest.fn((ctx) => {
      ctx.email = "johndoe@cmp.com";
    })
  );
  
  
  jest.mock("@cp/common", () => ({
    ...jest.requireActual("@cp/common"),
    routeGuard: jest.fn(() => jest.fn()),
    readGuard: jest.fn(() => jest.fn()),
    writeGuard: jest.fn((props) => {
      props.getIds({}, { query: { projectId:'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' } })
      props.getLevel()
      return jest.fn()
    }),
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
        const { error } = schema.validate({...req.query,...req.body});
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
  
  jest.mock('../../models/Project.model', () => {
    const mockSequelize = require('../mock-sequelize');
    const ProjectModel = mockSequelize.define('Project', {
          uid: 'myProjectId',
          programUId: 'myProgramId',
    });
    ProjectModel.findByPk = async (id) => {
      return ProjectModel.findOne({
        where: {
          uid: id
        }
      })
    }
    return {
        ProjectModel
    };
  });
  
  jest.setTimeout(10000);
  const {
    createChangeImpactV5,
  } = require("../../controller/ChangeImpactsTableController");
  const azureController = require("../../http-change-impact-post-v5/index");
  
  describe("Test Case for http-change-impact-post_v5 Azure Func", () => {
    let context;
    let req={};
    beforeEach(() => {
      context = {
        log: jest.fn(),
        log: { info: jest.fn() },
        done: jest.fn(),
        res: { status: {}, body: {} },
        bindingData: {},
        req: { params: {}, query: {} },
        clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
          roles: ['Organization_Editor_Access']
      };
      req = {
        body: {
          "title": "test_s1",
          "summary": "Employees should be\nresponsible for their careers, however there is still an expectation to have guidance and feedback from direct leaders. Expectations are that leaders help their employees in knowing whats available, whats a good fit, and to support in planning next moves.",
          "currentState": "Roles are primarily\nperformed in high cost locations.",
          "futureState": "Recruit and develop\nSenior GSL Lawyers in the GLN to support GSL Team",
          "creator": "Ajay Ghanshala",
          "owner": ["Ajay"],
          "startDate": "2024-09-20T00:00:00.000Z",
          "endDate": "2025-09-20T00:00:00.000Z",
          "degreeOfImpactPeople": "High",
          "degreeOfImpactProcess": "High",
          "degreeOfImpactTechnology": "Medium",
          "riskLevel": "High",  
          "riskLikelihood": "Low",  
          "level04": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
          "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
          "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
          "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
          "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
          "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
          "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
          "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
          "notes": {"notes": "Notes\ntest"},
          "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
          "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
          "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
          "interventions": ["Change network"],
          "changeImpactStatus": "Draft"
        },
        query:{
          projectId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        },
        headers: {
          'authorization': 'Bearer mockToken123',
      },
      
      };
      req.params={clientUId: '035b703d-2e7e-4b69-89cc-545382177666'}
  
    });
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it("Success Scenario", async () => {
      createChangeImpactV5.mockResolvedValue([]);
      req.body.interventions = ["Adoption measurement"];
      req.body.changeImpactStatus = "Draft"; 
      req.body.shgallkeys = [
        {
          shg: "550e8400-e29b-41d4-a716-446655440000", // Valid UUIDv4
          location: [
            "550e8400-e29b-41d4-a716-446655440001|550e8400-e29b-41d4-a716-446655440002|550e8400-e29b-41d4-a716-446655440003",
          ],
        },
      ];
      delete req.body.location1Ids;
      delete req.body.location2Ids;
      delete req.body.location3Ids;
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body).toHaveProperty("data");
    });
  
   
    it("CustomError Schema Error scenario", async () => {
      req.body.a= "1";
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Invalid date", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "Employees should be responsible for their careers, however there is still an expectation to have guidance and feedback from direct leaders. Expectations are that leaders help their employees in knowing whats available, whats a good fit, and to support in planning next moves.",
        "currentState": "Roles are primarily performed in high cost locations.",
        "futureState": "Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00",
        "endDate": "25-09-20T00:00:00",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "level04": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]
     
      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values with ;", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "123456789",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of title", async () => {
      req.body= {
        "title": "1231232",
        "summary": "12345asda6789",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for invalid Alpha numeric values of title", async () => {
      req.body= {
        "title": "~@#$%^&*()_+=-{}[]|',./?",
        "summary": "12345asda6789",
        "currentState": "currentstate",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["~@#$%^&*()_+=-{}[]|',./?"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of title with ;", async () => {
      req.body= {
        "title": "testas;dasds1",
        "summary": "123456789",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of summary", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "1231234",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("project dependancy items not guid",async () => { 
      req.body.projectDependencyIds = "test"
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for invalid Alpha numeric values of summary", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "~@#$%^&*()_+=-{}[]|',./?",
        "currentState": "currentstate",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of summary with ;", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "qweqeqwe;qweqwee",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of currentstate", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "asdasdsad",
        "currentState": "12312423",
        "futureState": "test",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Invalid Alpha numeric values of currentstate", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "asdasdsad",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Invalid Alpha numeric values of futurestate", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "asdasdsad",
        "currentState": "12312423",
        "futureState": "~@#$%^&*()_+=-{}[]|',./?",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of currentstate with ;", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "asdadasd",
        "currentState": "asdasdsd;asdasds",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of futureState", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "asdasdsd",
        "currentState": "asdasdasd",
        "futureState": "1234214",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values of futureState with ;", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "qweqweqwe",
        "currentState": "asdasdad",
        "futureState": "asdasd;asdasd",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values Of Creator", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "qweqeqwe",
        "currentState": "qweqeqe",
        "futureState": "test",
        "creator": "123124123",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("check for Alpha numeric values Of Owner", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "qweqeqwe",
        "currentState": "qweqeqe",
        "futureState": "test",
        "creator": "asdadasda",
        "owner": ["1231233123"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
  
  
    it("success scenario with alphanumeric chacters", async () => {
  
      createChangeImpactV5.mockResolvedValue([{
        "title": "test 1234567890 ~`!@#{}[]<>|=+_-()*&^%$:",
        "summary": "123456789",
        "currentState": "~@#$%^&*()_+=-{}[]|',./?",
        "futureState": "test ;",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["Change network"],
        "changeImpactStatus": "Draft"

      }]);
      req.body.interventions = ["Adoption measurement"];
      req.body.shgallkeys = [
        {
          shg: "550e8400-e29b-41d4-a716-446655440000", // Valid UUIDv4
          location: [
            "550e8400-e29b-41d4-a716-446655440001|550e8400-e29b-41d4-a716-446655440002|550e8400-e29b-41d4-a716-446655440003",
          ],
        },
      ];
      delete req.body.location1Ids;
      delete req.body.location2Ids;
      delete req.body.location3Ids;
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body).toHaveProperty("data");
    });
  
    it("Bad request error ", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "123456789 test",
        "futureState": "test",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "24-09-20T00:00:00.000Z",
        "endDate": "25-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":{"notes":"Notes"},
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("end date not valid", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "Employees should be responsible for their careers, however there is still an expectation to have guidance and feedback from direct leaders. Expectations are that leaders help their employees in knowing whats available, whats a good fit, and to support in planning next moves.",
        "currentState": "Roles are primarily performed in high cost locations.",
        "futureState": "Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "2024-09-20T00:00:00.000Z",
        "endDate": "20-09-20T00:00:00",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "level04": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":"Notes",
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
  
    it("end date should not fall before start date", async () => {
      req.body= {
        "title": "test_s1",
        "summary": "Employees should be responsible for their careers, however there is still an expectation to have guidance and feedback from direct leaders. Expectations are that leaders help their employees in knowing whats available, whats a good fit, and to support in planning next moves.",
        "currentState": "Roles are primarily performed in high cost locations.",
        "futureState": "Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "2024-09-20T00:00:00.000Z",
        "endDate": "2023-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "level04": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependencyIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":"Notes",
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("error to check field with spaces", async () => {
      req.body= {
        "title": " ",
        "summary": "       ",
        "currentState": "Roles are primarily performed in high cost locations.",
        "futureState": "Recruit and develop Senior GSL Lawyers in the GLN to support GSL Team",
        "creator": "Ajay Ghanshala",
        "owner": ["Ajay"],
        "startDate": "2024-09-20T00:00:00.000Z",
        "endDate": "2023-09-20T00:00:00.000Z",
        "degreeOfImpactPeople": "High",
        "degreeOfImpactProcess": "High",
        "degreeOfImpactTechnology": "Medium",
        "riskLevel": "High",  
        "riskLikelihood": "Low",  
        "stakeholders": [{"id": "ABF8E074-71F6-46F4-8CEB-00133F4734C3","perceptionOfChange":"Positive" }] ,
        "location1Ids":["16DDFF97-17CB-4D1C-B640-87EB1AB23AB2"],
        "location2Ids":["4D351164-3437-4FDB-BCD0-26196BE9B004"],
        "location3Ids":["9F449965-1E2E-4630-B05D-651B3B8D901F"],
        "businessProcessLevel1Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel2Ids":["163144D8-8801-458C-86D4-165EC89B5111"],
        "businessProcessLevel3Ids":["3B26D600-6D70-41A3-B1B9-E6E279DC590C"],
        "workstreamIds": ["AB9FA84B-A8D2-4E77-B567-59D11D098B96","8B0B69A7-C49F-47F2-B2AC-EC834F7DBDD8"],
        "projectDependenciesIds": "91455F40-9B26-4705-A189-0218E6051730",
        "notes":"Notes",
        "people":{"employeeExperience": null,"leadership":"High","cultureAndBehavior":"Low","learningOrSkilling":"Low","IDE":"Low"},
        "process":{"governance":"High","opModel":"Low","orgDesign":"Low","processAndProcedures":"Low","sustainability":"Low","rolesAndResponsibilities":"Low","waysOfWorking":"Low"},
        "technology":{"dataAndAnalytics":"High","insightsAndReporting":"Low","security":"Low","systemsAndPlatforms":"Low","toolsAndTemplates":"Low"},
        "interventions": ["intervention1"]

      };
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - summary \n", async () => {
      req.body.summary = '\n\t\r',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - currentState \n", async () => {
      req.body.currentState = '\n\r\t',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - futureState \n", async () => {
      req.body.futureState = '\n\r\t',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - currentState \n", async () => {
      req.body.notes.notes = '\n\t\r',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - summary more than 2000", async () => {
      req.body.summary = 'Maintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large123456789121',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - currentState more than 2000", async () => {
      req.body.currentState = 'Maintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large123456789121',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - futureState more than 2000", async () => {
      req.body.futureState = 'Maintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large AI models can be prohibitively expensive. Cloud environments offer a pay-as-you-go model.\nMaintaining on-premises infrastructure for running and training large123456789121',
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - Owner semicolon check", async () => {
      req.body.Owner = ['testàtest2'],
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
    it("Error from DB", async () => {
      createChangeImpactV5.mockImplementation(()=>{
        throw new CustomError("Error while performing update in DB", 400, {
          status: false,
          error: "Error while performing update in DB",
        })
      });
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Change Impact already exists", async () => {
      createChangeImpactV5.mockImplementation(()=>{
        throw new CustomError("Change Impact already exists", 409, {
          status: false,
          error: "Change Impact already exists",
        })
      });
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Error from Controller", async () => {
      createChangeImpactV5.mockImplementation(() => {
        throw new CustomError("Error from Controller", 400, {
          status: false,
          error: "Error from Controller",
        });
      });
      expect(azureController(context, req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - owner null", async () => {
      req.body.owner = null,
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - owner empty", async () => {
      req.body.owner = "",
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - owner blank array", async () => {
      req.body.owner = [],
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - owner null value", async () => {
      req.body.owner = ["a", null, ""],
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - owner value more then 240 chars", async () => {
      req.body.owner = ["qqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqqq"],
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - owner Object more then 20", async () => {
      req.body.owner = ["q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q","q"],
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
    
  });
  