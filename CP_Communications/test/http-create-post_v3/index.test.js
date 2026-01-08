const defaults = require("../defaults");
const { createCommunicationV3 } = require('../../services/communications.service');
const  azureHandler = require("../../http-create-post_v3/index");
const { CustomError } = require("@cp/common/src/errors");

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

jest.mock('../../utils/invalidate-sh-table-cache', () => ({
  invalidateSHTableCache: jest.fn(),
}));


const mssqlDB = require('../../config/mssqldatabase');
  
jest.mock('../../config/mssqldatabase', () => ({
  executeQuery: jest.fn(),
  getRequest: jest.fn(),
}));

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
      const { error } = schema.validate
      ({
        projectId:req.query.projectId,
        title: req.body.title,
        description: req.body.description,
        status: req.body.status,
        channel: req.body.channel,
        content: req.body.content,
        startDate: req.body.startDate,
        endDate: req.body.endDate,
        level04Ids: req.body.level04Ids,
        priority: req.body.priority,
        sender: req.body.sender,
        owner: req.body.owner,
        contentSources: req.body.contentSources,
        approver: req.body.approver,
      });
      if (error) {
        options.transformErrorMessage(error.details[0].path[0] === "priority" ? error.details[0].message : [error]);
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req);
      }
    }),
}));

jest.mock("../../config/database", () => require("../mock-sequelize"))

jest.mock("../../services/communications.service", () => {
  const originalModule = jest.requireActual('../../services/communications.service')

  return {
    __esModule: true,
    ...originalModule,
    createCommunicationV3: jest.fn()
  }
});

jest.mock('../../model/Project.model', () => {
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

describe("http-create-post V3", () => {
  let context;
  let req={};

  beforeEach(() => {
    context = {
      log: jest.fn(), done: jest.fn(), res: { status: {}, body: {} },
      bindingData: {}, req: { params: {}, query: {}},
      clientUId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      roles: ['Organization_Editor_Access']
    };

    context.req.params = {
      programId: "BFB0E522-BDD3-4264-B9B5-0E031D43A31B",
      clientUId: "90D4EFAE-4CED-4EA0-84FD-568514A374A2"
    };
    req = {
      ...defaults.req,
      params: { clientUId: "035b703d-2e7e-4b69-89cc-545382177666" },
      body: {
        "title": "Announcement",
        "description": "Email from CALs outlining the transformation purpose and \n goals.",
        "status": "Not Started", 
        "channel": "In-person Event",
        "content": ["Video"],
        "owner": ["Max","Meyer"],
        "startDate": "2024-09-20T00:00:00.000Z",
        "endDate": "2025-09-20T00:00:00.000Z",
        "frequency": "One-Time",
        "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        "priority": "Yes",
        "approver": ["ABC"],
        "sender": "Sipos Veronika",
        "locations":{
            "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
            "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
            "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                        },
        "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
        "internalExternal": "Both",
        "legalContact": false,
        "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        "contentSources": "content\nsource",
        "engagementLevel": 66
      },
      query: {projectId: "59ca82fc-88a3-4987-b265-540d0342ad60"},
    }
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it("should return status code 200", async () => {
    // const mockResult ={
    //       "body" : {
    //       "success" : true,
    //       "data" : {
    //        "message" : "Communication createcommJSONTest106 is successfully created !",
    //        "id": "AF7CE20A-31E2-45F6-A15E-2FA0F89ACD28"
    //       },
    //     }
    //   };

      const mockResult ={
        OutputMessage: "Communication createcommdesc205 is successfully created !",
        id: "689E08F2-CE27-4C4E-8EF0-856091CA8175",
        OutputCode: 1,
      }
      
    createCommunicationV3.mockResolvedValue(mockResult);
    await azureHandler(context, req);

    //expect(context.res.status).toEqual(200);
    //expect(context.res).toHaveProperty("data");
    expect(context.res.body).toHaveProperty("success", true);
  });


  it("Invalid date", async () => {
    req.body= {
      "title": "Announcement",
        "description": "Email from CALs outlining the transformation purpose and \n goals.",
        "status": "Not Started", 
        "channel": "In-person Event",
        "content": ["Video"],
        "owner": ["Max Meyer"],
        "startDate": "24-09-20T00:00:00",
        "endDate": "25-09-20T00:00:00",
        "frequency": "One-Time",
        "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        "priority": "Yes",
        "approver": ["ABC"],
        "sender": "Sipos Veronika",
        "locations":{
            "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
            "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
            "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                        },
        "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
        "internalExternal": "Both",
        "legalContact": false,
        "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        "contentSources": "content\nsource",
        "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("check for Alpha numeric values with ;", async () => {
    req.body= {
      "title": "Announcement",
        "description": "~@#$%^&*()_+=-{}[]|',./?",
        "status": "Not Started", 
        "channel": "In-person Event",
        "content": ["Video"],
        "owner": ["Max Meyer"],
        "startDate": "24-09-20T00:00:00",
        "endDate": "25-09-20T00:00:00",
        "frequency": "One-Time",
        "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        "priority": "Yes",
        "approver": ["ABC"],
        "sender": "Sipos Veronika",
        "locations":{
            "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
            "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
            "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                        },
        "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
        "internalExternal": "Both",
        "legalContact": false,
        "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        "contentSources": "content\nsource",
        "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("check for Alpha numeric values of title", async () => {
    req.body= {
      "title": "123456",
        "description": "~@#$%^&*()_+=-{}[]|',./?",
        "status": "Not Started", 
        "channel": "In-person Event",
        "content": ["Video"],
        "owner": ["Max Meyer"],
        "startDate": "24-09-20T00:00:00",
        "endDate": "25-09-20T00:00:00",
        "frequency": "One-Time",
        "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
        "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
        "priority": "Yes",
        "approver": ["ABC"],
        "sender": "Sipos Veronika",
        "locations":{
            "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
            "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
            "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                        },
        "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
        "internalExternal": "Both",
        "legalContact": false,
        "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
        "contentSources": "content\nsource",
        "engagementLevel": 66
          };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("check for invalid Alpha numeric values of title", async () => {
    req.body= {
      "title": "~@#$%^&*()_+=-{}[]|',./?",
      "description": "~@#$%^&*()_+=-{}[]|',./?",
      "status": "Not Started", 
      "channel": "In-person Event",
      "content": ["Video"],
      "owner": ["Max Meyer"],
      "startDate": "24-09-20T00:00:00",
      "endDate": "25-09-20T00:00:00",
      "frequency": "One-Time",
      "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
      "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
      "priority": "Yes",
      "approver": ["ABC"],
      "sender": "Sipos Veronika",
      "locations":{
          "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                      },
      "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
      "internalExternal": "Both",
      "legalContact": false,
      "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
      "contentSources": "content\nsource",
      "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("check for Alpha numeric values of title with ;", async () => {
    req.body= {
      "title": "testas;dasds1",
      "description": "~@#$%^&*()_+=-{}[]|',./?",
      "status": "Not Started", 
      "channel": "In-person Event",
      "content": ["Video"],
      "owner": ["Max Meyer"],
      "startDate": "24-09-20T00:00:00",
      "endDate": "25-09-20T00:00:00",
      "frequency": "One-Time",
      "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
      "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
      "priority": "Yes",
      "approver": ["ABC"],
      "sender": "Sipos Veronika",
      "locations":{
          "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                      },
      "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
      "internalExternal": "Both",
      "legalContact": false,
      "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
      "contentSources": "content\nsource",
      "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("check for Alpha numeric values Of Owner", async () => {
    req.body= {
      "title": "testas;dasds1",
      "description": "~@#$%^&*()_+=-{}[]|',./?",
      "status": "Not Started", 
      "channel": "In-person Event",
      "content": ["Video"],
      "owner": ["1231233123"],
      "startDate": "24-09-20T00:00:00",
      "endDate": "25-09-20T00:00:00",
      "frequency": "One-Time",
      "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
      "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
      "priority": "Yes",
      "approver": ["ABC"],
      "sender": "Sipos Veronika",
      "locations":{
          "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                      },
      "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
      "internalExternal": "Both",
      "legalContact": false,
      "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
      "contentSources": "content\nsource",
      "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("end date not valid", async () => {
    req.body= {
      "title": "testas;dasds1",
      "description": "~@#$%^&*()_+=-{}[]|',./?",
      "status": "Not Started", 
      "channel": "In-person Event",
      "content": ["Video"],
      "owner": ["1231233123"],
      "startDate": "2024-09-20T00:00:00.000Z",
      "endDate": "20-09-20T00:00:00",
      "frequency": "One-Time",
      "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
      "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
      "priority": "Yes",
      "approver": ["ABC"],
      "sender": "Sipos Veronika",
      "locations":{
          "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                      },
      "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
      "internalExternal": "Both",
      "legalContact": false,
      "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
      "contentSources": "content\nsource",
      "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });

  it("end date should not fall before start date", async () => {
    req.body= {
      "title": "testas;dasds1",
      "description": "~@#$%^&*()_+=-{}[]|',./?",
      "status": "Not Started", 
      "channel": "In-person Event",
      "content": ["Video"],
      "owner": ["1231233123"],
      "startDate": "2024-09-20T00:00:00.000Z",
      "endDate": "2023-09-20T00:00:00.000Z",
      "frequency": "One-Time",
      "level04Ids": ["ABF8E074-71F6-46F4-8CEB-00133F4734C3"],
      "changeImpacts": ["9c0617e6-61f9-49f8-9766-21e398fa0e01"],
      "priority": "Yes",
      "approver": ["ABC"],
      "sender": "Sipos Veronika",
      "locations":{
          "level1": ["16DDFF97-17CB-4D1C-B640-87EB1AB25AB5"],
          "level2": ["4D351164-3437-4FDB-BCD0-26196BE9B004"],
          "level3": ["ECC8FDCA-116D-49A6-92CD-DEB81022E06E"] 
                      },
      "workstreamIds": ["01380450-444B-4D04-A871-81B2778C3686", "30A46A83-4093-4D3B-AC6C-2CD3A997244A"],
      "internalExternal": "Both",
      "legalContact": false,
      "languagesId": ["0926D367-4E2C-4D38-98E9-95A4E921F966"],
      "contentSources": "content\nsource",
      "engagementLevel": 66
    };
    expect(azureHandler(context,req)).rejects.toThrow(CustomError);
  });



  it("should return status code 422 invalid data type in payload", async () => {
    req.body.title = null;
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("should return status code 400 invalid data type in payload - title ", async () => {
    req.body.title = "😀"
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("should return status code 400 invalid data type in payload - description", async () => {
    req.body.description = "😀"
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("should return status code 400 invalid data type in payload - sender", async () => {
    req.body.sender= "😀"
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("should return status code 400 invalid data type in payload - contentSources", async () => {
    req.body.contentSources= "😀"
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("should return status code 400 invalid data type in payload - owner", async () => {
    req.body.owner= "😀"
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("should return status code 400 invalid data type in payload - approver", async () => {
    req.body.approver= "😀"
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  

  it("Error Scenario", async () => {
    req.body.priority = true;
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });

  it("Error Scenario for 400", async () => {
    req.body = {};
    await expect(azureHandler(context, req)).rejects.toThrow(CustomError);
  });
});












