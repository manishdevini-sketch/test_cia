const {
    updateCITableV5,
  } = require("../../controller/ChangeImpactsTableController");
  const {
    InternalError,
    BadRequestError,
    CustomError,
  } = require("@cp/common");
  
  jest.mock("../../controller/ChangeImpactsTableController", () => ({
    updateCITableV5: jest.fn(),
  }));
  
  jest.mock("../../config/database", () => require("../mock-sequelize"));
  
  jest.mock("@cp/common/src/middleware/auth", () =>
    jest.fn((ctx) => {
      ctx.email = "johndoe@cmp.com";
    })
  );
  
  jest.mock("@cp/common", () => ({
    ...jest.requireActual("@cp/common"),
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
      ctx.roles = [{UserInfoUId:'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',ClientUId:'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'}]
      ctx.userInfoUId='QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
      ctx.clientUId='ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
      return ctx
    }),
    writeGuard: jest.fn((props) => {
      props.getIds({}, { query: { projectId:'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' } })
      props.getLevel()
      return jest.fn()
    }),
    readGuard: jest.fn((props) => {
      props.getIds({}, { query: { projectId: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' } })
      props.getLevel()
      return jest.fn()
    }),
    retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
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
  
  const azureController = require("../../http-edit-change-impact-post_v5/index");
  
  describe("Test Case for http-edit-change-impact-post_v5 Azure Func", () => {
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
      };
      req = {
        body: {
          changeImpactId: "DFB0E522-BDD3-4264-B9B5-0E031D43A31B",
          title: "abc",
          summary: "summary\ntest",
          currentState: "current\nstate",
          futureState: "future\nstate",
          creator:"xyz",
          owner:["xyz"],
          startDate:"2024-05-09T12:30:00.000Z",
          endDate:"2024-05-10T12:30:00.000Z",
          level04:[{id:"DFB0E522-BDD3-4264-B9B5-0E031D43A31B",perceptionOfChange:'Neutral'}],
          modifications:"qwe",
          notes:{
            "notes":"notes\ntest"}
        },
        query:{
          projectId:"BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        },
        headers: {
          'authorization': 'Bearer mockToken123',
      },
        interventions: ["Change network"],
        changeImpactStatus: "Draft"
      };
    });
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it("Success Scenario", async () => {
      updateCITableV5.mockResolvedValue([]);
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
      await azureController(context, req);
      expect(context.res).toHaveProperty("body");
      expect(context.res.body).toHaveProperty("success", true);
      expect(context.res.body).toHaveProperty("data");
    });
  
    it("Missing required params Error scenario", async () => {
      req.body={
        changeImpactId: "DFB0E522-BDD3-4264-B9B5-0E031D43A31B",
        
        creator:"xyz",
        startDate:"2024-05-09T12:30:00.000Z",
        endDate:"2024-05-10T12:30:00.000Z",
        level04:[{id:"DFB0E522-BDD3-4264-B9B5-0E031D43A31B",perceptionOfChange:'Neutral'}],
        modifications:"qwe"
      },
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Incorrect format - failing joi validation summary", async () => {
      req.body={
        ...req.body,
        summary: '😀',
      },
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Incorrect format - failing joi validation currentState", async () => {
      req.body={
        ...req.body,
        currentState: '😀',
      },
      expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Incorrect format - failing joi validation futureState", async () => {
      req.body={
        ...req.body,
        futureState: '😀',
      },
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Incorrect format - failing joi validation owner", async () => {
      req.body={
        ...req.body,
        owner: ['😀'],
      },
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Incorrect format - failing joi validation endDate", async () => {
      req.body={
        ...req.body,
        endDate: null,
      },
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
      await azureController(context,req)
      expect(context.res.body).toHaveProperty("success", true);
    });
  
    it("Invalid start date", async () => {
      req.body.startDate="2024-31-04";
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Invalid end date", async () => {
      req.body.endDate= "2024-31-04";
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("alphanumeric check with ; error", async () => {
      req.body.title= "!@#$%^&*()-_+=[]{}|:',.?/ test 😀";
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("field with spaces", async () => {
      req.body.title= "   ";
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("end date less than start date", async () => {
      req.body.startDate="2024-05-09T12:30:00",
      req.body.endDate="2023-05-10T12:30:00",
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
  
    it("Schema Error scenario:incorrect dataType ", async () => {
      req.query = { projectId:1 };
        await expect(azureController(context,req)).rejects.toThrow(CustomError);
      });
  
    it("should return error - Owner invalid character check", async () => {
      req.body.Owner = ['😀'],
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("should return error - futurestate invalid character check", async () => {
      req.body.futureState = '😀',
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
    it("Change Impact already exists", async () => {
      updateCITableV5.mockImplementation(()=>{
        throw new CustomError("Change Impact already exists", 409, {
          status: false,
          error: "Change Impact already exists",
        })
      });
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
    });
  
    it("Error from DB", async () => {
      updateCITableV5.mockImplementation(()=>{
        throw new CustomError("Error while performing update in DB", 500, {
          status: false,
          error: "Error while performing update in DB",
        })
      });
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
      await expect(azureController(context,req)).rejects.toThrow(InternalError);
    });
  
    it("Catch Block Error Handling", async () => {
      updateCITableV5.mockRejectedValue(new Error("Custom Error Occured"));
      await expect(azureController(context,req)).rejects.toThrow(CustomError);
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
  