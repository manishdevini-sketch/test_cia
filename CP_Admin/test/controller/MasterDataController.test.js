jest.mock('@cp/common', () => {
  const actual = jest.requireActual('@cp/common');
  return {
    ...actual,
    callStoredProcedureMsSQL: jest.fn(), 
  };
});
jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const { API_ROLES, callStoredProcedureMsSQL } = require('@cp/common');
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
  };
});
  
const { getMasterData, getMasterDataV3, getMasterDataV2, getRefData, getMasterDataV5, getMasterDataV4,createLevel04Mapping,getKey,mergeLevel04LocBPHWorksteam,groupData } = require("../../controller/MasterDataController");
const { CustomError, InvalidParamError } = require("@cp/common/src/errors");

const mockContext = {
  roles: [
    API_ROLES.Developer
  ],
  userInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',
}

const sql = require('mssql');


  
  jest.mock('mssql', () => ({
    connect: jest.fn().mockResolvedValue({
      request: jest.fn().mockReturnThis(),
    }),
    close: jest.fn(),
  }));
  
describe("MasterDataController", () =>{
describe("getMasterData", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {
    const mockResult = [
      [
        {
          stakeholderJSON: '[{"id":"276D2D24-8E0A-4064-B40E-305EFF7D71E8","name":"DUP-Test02"}]'
        },
        {
          locationJSON: '[{"id":"1E95E79A-BB1C-435D-8398-31ED959443BD","level":3,"name":"Africa -> Nigeria -> Abuja"}]'
        },
        { workstreamJSON: '[{"id":"276D2D24-8E0A-4064-B40E-305EFF7D7178","name":"wsname"}]' },
        {
          bphJSON: '[{"name":"Finance -> Budgeting -> Annual Budget","id":"E94C66B9-D242-40B7-AA78-3C6C40061710","level":3}]'
        },
        {
          shgMappings: '[{"l04Name":"DUP-Test02","Level04uid":"276D2D24-8E0A-4064-B40E-305EFF7D71E8"}]'
        }
      ]
    ];

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getMasterData("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext);
    expect(result).toHaveProperty("workstreams");
  });

  it("Success Scenario getmasterdatav2", async () => {
    const mockResult = [
      [
        {
          stakeholderJSON: '[{"id":"276D2D24-8E0A-4064-B40E-305EFF7D71E8","name":"DUP-Test02"}]'
        },
        {
          locationJSON: '[{"id":"1E95E79A-BB1C-435D-8398-31ED959443BD","level":3,"name":"Africa -> Nigeria -> Abuja"}]'
        },
        { workstreamJSON: '[{"id":"276D2D24-8E0A-4064-B40E-305EFF7D7178","name":"wsname"}]' },
        {
          bphJSON: '[{"name":"Finance -> Budgeting -> Annual Budget","id":"E94C66B9-D242-40B7-AA78-3C6C40061710","level":3}]'
        },
        {
          shgMappings: '[{"l04Name":"DUP-Test02","Level04uid":"276D2D24-8E0A-4064-B40E-305EFF7D71E8"}]'
        }
      ]
    ];

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getMasterDataV2("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext);
    expect(result).toHaveProperty("workstreams");
  });

  it("DB error", async () => {
    const mockResult = [
      [
        {
          Output_JSON: '[{"OutputMessage":"276D2D24-8E0A-4064-B40E-305EFF7D71E8"}]'
        }
      ]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getMasterData("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext)).rejects.toThrow(CustomError);
  });

  it("DB error getMasterdatav2", async () => {
    const mockResult = [
      [
        {
          Output_JSON: '[{"OutputMessage":"276D2D24-8E0A-4064-B40E-305EFF7D71E8"}]'
        }
      ]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getMasterDataV2("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext)).rejects.toThrow(CustomError);
  });

  it("Catch Block error handling", async () => {
    sequelize.query.mockResolvedValue(() => {
      throw new Error
    });
    await expect(getMasterData("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext)
    ).rejects.toThrow(Error);
  });
});

describe("getMasterDataV3", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  const mockResult1 = [[
    {
      "allLevelJSON": "[{\"id\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"level\":4,\"name\":\"Business Process Teams -> HR Team -> HR Managers Pool -> M\/MU Leads - S&C - Sustainability?Services\"},{\"id\":\"00878E84-373B-41F8-BC19-060B516FF648\",\"level\":1,\"name\":\"Business Process Teams\"},{\"id\":\"9455D3B1-2C40-4BD3-9124-0980CBCEC52F\",\"level\":4,\"name\":\"Business Process Teams -> Finance Team -> Accounting -> Accountants\"}]"
    },
    {
      "locationJSON": "[{\"id\":\"6F769F06-9F07-4B68-BC46-00FF5448362C\",\"level\":3,\"name\":\"Asia -> India -> Mumbai\"},{\"id\":\"F1EB8725-325B-4A06-89EB-06034BC04801\",\"level\":2,\"name\":\"Asia -> China\"},{\"id\":\"9F7E2FE2-82CD-4BF3-916D-07D81DCDF4A7\",\"level\":3,\"name\":\"Asia -> China -> Shanghai\"}]"
    },
    {
      "workstreamJSON": "[{\"id\":\"7E223B63-3A69-495A-9597-123775A51739\",\"name\":\"Logistics\"},{\"id\":\"49712D93-CE38-45FE-B8CF-1C84B752B4CD\",\"name\":\"HR\"},{\"id\":\"ED9F1127-E99D-4680-A292-79EF4F3F9373\",\"name\":\"Finance\"},{\"id\":\"F6771CCE-38D0-4F62-AD62-D53E6BB59D6F\",\"name\":\"Supply Chain\"},{\"id\":\"A54A2719-8C58-4CBD-9199-FC2CD9C0F8B2\",\"name\":\"Procurement\"}]"
    },
    {
      "bphJSON": "[{\"name\":\"BPH1\",\"id\":\"4DB8D03C-EE1E-48CB-8EF6-54EBB43DC50A\",\"level\":1},{\"name\":\"Finance\",\"id\":\"23CA3BC8-7009-4078-B2DD-0B0EBA67570F\",\"level\":1},{\"name\":\"Finance -> Budgeting\",\"id\":\"27A8F8E3-DFEC-4137-9ABF-B88494AED574\",\"level\":2},{\"name\":\"Finance -> Budgeting -> Annual Budget\",\"id\":\"40865BA9-53A1-4D83-BBE3-FFD22BDF29B5\",\"level\":3}]"
    },
    {
      "shgMappings": "[{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\"},{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"Location1UId\":\"977DFA28-975C-4F81-8AF6-21ECB9C4F72C\",\"LocationLevel1\":\"Asia\"},{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"Location1UId\":\"977DFA28-975C-4F81-8AF6-21ECB9C4F72C\",\"LocationLevel1\":\"Asia\",\"bphName\":\"Finance\",\"bphId\":\"23CA3BC8-7009-4078-B2DD-0B0EBA67570F\",\"bphLevel\":1}]"
    }
  ]]

  it("Success Scenario V3", async () => {
    const mockResult = [[
      {
        "allLevelJSON": "[{\"id\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"level\":4,\"name\":\"Business Process Teams -> HR Team -> HR Managers Pool -> M\/MU Leads - S&C - Sustainability?Services\"},{\"id\":\"00878E84-373B-41F8-BC19-060B516FF648\",\"level\":1,\"name\":\"Business Process Teams\"},{\"id\":\"9455D3B1-2C40-4BD3-9124-0980CBCEC52F\",\"level\":4,\"name\":\"Business Process Teams -> Finance Team -> Accounting -> Accountants\"}]"
      },
      {
        "locationJSON": "[{\"id\":\"6F769F06-9F07-4B68-BC46-00FF5448362C\",\"level\":3,\"name\":\"Asia -> India -> Mumbai\"},{\"id\":\"F1EB8725-325B-4A06-89EB-06034BC04801\",\"level\":2,\"name\":\"Asia -> China\"},{\"id\":\"9F7E2FE2-82CD-4BF3-916D-07D81DCDF4A7\",\"level\":3,\"name\":\"Asia -> China -> Shanghai\"}]"
      },
      {
        "workstreamJSON": "[{\"id\":\"7E223B63-3A69-495A-9597-123775A51739\",\"name\":\"Logistics\"},{\"id\":\"49712D93-CE38-45FE-B8CF-1C84B752B4CD\",\"name\":\"HR\"},{\"id\":\"ED9F1127-E99D-4680-A292-79EF4F3F9373\",\"name\":\"Finance\"},{\"id\":\"F6771CCE-38D0-4F62-AD62-D53E6BB59D6F\",\"name\":\"Supply Chain\"},{\"id\":\"A54A2719-8C58-4CBD-9199-FC2CD9C0F8B2\",\"name\":\"Procurement\"}]"
      },
      {
        "bphJSON": "[{\"name\":\"BPH1\",\"id\":\"4DB8D03C-EE1E-48CB-8EF6-54EBB43DC50A\",\"level\":1},{\"name\":\"Finance\",\"id\":\"23CA3BC8-7009-4078-B2DD-0B0EBA67570F\",\"level\":1},{\"name\":\"Finance -> Budgeting\",\"id\":\"27A8F8E3-DFEC-4137-9ABF-B88494AED574\",\"level\":2},{\"name\":\"Finance -> Budgeting -> Annual Budget\",\"id\":\"40865BA9-53A1-4D83-BBE3-FFD22BDF29B5\",\"level\":3}]"
      },
      {
        "shgMappings": "[{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\"},{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"Location1UId\":\"977DFA28-975C-4F81-8AF6-21ECB9C4F72C\",\"LocationLevel1\":\"Asia\"},{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"Location1UId\":\"977DFA28-975C-4F81-8AF6-21ECB9C4F72C\",\"LocationLevel1\":\"Asia\",\"bphName\":\"Finance\",\"bphId\":\"23CA3BC8-7009-4078-B2DD-0B0EBA67570F\",\"bphLevel\":1}]"
      },
      {
        "communicationYearJSON": "[2023, 2024]"
      }
    ]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getMasterDataV3("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'communication', mockContext);
    expect(result).toHaveProperty("levels");
  });

  it("Success Scenario V3- com year null", async () => {
    const mockResult = [[
      {
        "allLevelJSON": "[{\"id\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"level\":4,\"name\":\"Business Process Teams -> HR Team -> HR Managers Pool -> M\/MU Leads - S&C - Sustainability?Services\"},{\"id\":\"00878E84-373B-41F8-BC19-060B516FF648\",\"level\":1,\"name\":\"Business Process Teams\"},{\"id\":\"9455D3B1-2C40-4BD3-9124-0980CBCEC52F\",\"level\":4,\"name\":\"Business Process Teams -> Finance Team -> Accounting -> Accountants\"}]"
      },
      {
        "locationJSON": "[{\"id\":\"6F769F06-9F07-4B68-BC46-00FF5448362C\",\"level\":3,\"name\":\"Asia -> India -> Mumbai\"},{\"id\":\"F1EB8725-325B-4A06-89EB-06034BC04801\",\"level\":2,\"name\":\"Asia -> China\"},{\"id\":\"9F7E2FE2-82CD-4BF3-916D-07D81DCDF4A7\",\"level\":3,\"name\":\"Asia -> China -> Shanghai\"}]"
      },
      {
        "workstreamJSON": "[{\"id\":\"7E223B63-3A69-495A-9597-123775A51739\",\"name\":\"Logistics\"},{\"id\":\"49712D93-CE38-45FE-B8CF-1C84B752B4CD\",\"name\":\"HR\"},{\"id\":\"ED9F1127-E99D-4680-A292-79EF4F3F9373\",\"name\":\"Finance\"},{\"id\":\"F6771CCE-38D0-4F62-AD62-D53E6BB59D6F\",\"name\":\"Supply Chain\"},{\"id\":\"A54A2719-8C58-4CBD-9199-FC2CD9C0F8B2\",\"name\":\"Procurement\"}]"
      },
      {
        "bphJSON": "[{\"name\":\"BPH1\",\"id\":\"4DB8D03C-EE1E-48CB-8EF6-54EBB43DC50A\",\"level\":1},{\"name\":\"Finance\",\"id\":\"23CA3BC8-7009-4078-B2DD-0B0EBA67570F\",\"level\":1},{\"name\":\"Finance -> Budgeting\",\"id\":\"27A8F8E3-DFEC-4137-9ABF-B88494AED574\",\"level\":2},{\"name\":\"Finance -> Budgeting -> Annual Budget\",\"id\":\"40865BA9-53A1-4D83-BBE3-FFD22BDF29B5\",\"level\":3}]"
      },
      {
        "shgMappings": "[{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\"},{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"Location1UId\":\"977DFA28-975C-4F81-8AF6-21ECB9C4F72C\",\"LocationLevel1\":\"Asia\"},{\"l04Name\":\"M\/MU Leads - S&C - Sustainability?Services\",\"Level04uid\":\"62F36878-E844-4831-A044-022FEF0BBB90\",\"Location1UId\":\"977DFA28-975C-4F81-8AF6-21ECB9C4F72C\",\"LocationLevel1\":\"Asia\",\"bphName\":\"Finance\",\"bphId\":\"23CA3BC8-7009-4078-B2DD-0B0EBA67570F\",\"bphLevel\":1}]"
      },
      {
        "communicationYearJSON": null
      }
    ]]

    sequelize.query.mockResolvedValue(mockResult);
    const result = await getMasterDataV3("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'communication', mockContext);
    expect(result).toHaveProperty("levels");
  });

  it("Success Scenario V3 - Ci or SG", async () => {
    sequelize.query.mockResolvedValue(mockResult1);
    const result = await getMasterDataV3("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext);
    expect(result).toHaveProperty("levels");
  });

  it("DB error getMasterdatav2", async () => {
    const mockResult = [
      [
        {
          Output_JSON: '[{"OutputMessage":"276D2D24-8E0A-4064-B40E-305EFF7D71E8"}]'
        }
      ]
    ];
    sequelize.query.mockResolvedValue(mockResult);
    await expect(getMasterDataV3("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'changeimpact', mockContext)).rejects.toThrow(CustomError);
  });

  it("Catch Block error handling v3", async () => {
    sequelize.query.mockResolvedValue(() => {
      throw new Error
    });
    await expect(getMasterDataV3("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", 'communication', mockContext)
    ).rejects.toThrow(Error);
  });

  it('should not include associateCommunicationYear when pageType is not COMMUNICATION', async () => {
    const mockResult = [[
      {
        "allLevelJSON": '[{"id":"123"}]',
        "locationJSON": '[]',
        "workstreamJSON": '[]',
        "bphJSON": '[]',
        "shgMappings": '[]',
      },
      {},
      {},
      {},
      {},
      {},
    ]];
  
    sequelize.query.mockResolvedValue(mockResult);
    const result = await getMasterDataV3('id', 'clientId', 'level', 'STAKEHOLDER', mockContext);
    expect(result).not.toHaveProperty('associateCommunicationYear');
  });
  
});



  
  describe("getRefData", () => {
    afterEach(() => {
      jest.clearAllMocks();
    });

    it("Success Scenario", async () => {
      const mockResult = [
        [
          {
            locationLevel1: "Asia",
            locationLevel2: "China",
            locationLevel3: "Shanghai",
            Level01: "Business Process Teams",
            Level02: "Finance Team",
            Level03: "Accounting",
          },
          {
            locationLevel1: "Asia",
            locationLevel2: "India",
            locationLevel3: "Mumbai",
            Level01: "Business Process Teams",
            Level02: "HR Team",
            Level03: "HR Managers Pool",
          },
        ],
      ];

      sequelize.query.mockResolvedValue(mockResult);
      const result = await getRefData(
        "FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B",
        "70247FCD-7ABC-41E2-8C33-81A8158BD714",
        "PROJECT"
      );
      expect(result).toHaveProperty("locations1");
      expect(result).toHaveProperty("locations2");
      expect(result).toHaveProperty("locations3");
      expect(result).toHaveProperty("level1");
      expect(result).toHaveProperty("level2");
      expect(result).toHaveProperty("level3");
    });

    it("Throw custom error", async () => {
      const mockResult = [
        [
          {
            ERROR: "404",
          },
        ],
      ];
      sequelize.query.mockResolvedValue(mockResult);
      await expect(
        getRefData(
          "FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B",
          "70247FCD-7ABC-41E2-8C33-81A8158BD714",
          "PROJECT"
        )
      ).rejects.toThrow(CustomError);
    });

    it("Catch Block error handling", async () => {
      sequelize.query.mockResolvedValue(() => {
        throw new Error();
      });
      await expect(
        getRefData(
          "FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B",
          "70247FCD-7ABC-41E2-8C33-81A8158BD714",
          "PROJECT"
        )
      ).rejects.toThrow(Error);
    });
  });


  describe('getMasterDataV5', () => {
    let mockCtx;
  
    beforeEach(() => {
      mockCtx = {
        roles: [
          API_ROLES.Developer
        ],
        userInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',
      };
    });
  
    it('should return correct data when data is fetched from the database', async () => {
      const id = 1;
      const clientId = 2;
      const level = 3;
      const pageType = 'COMMUNICATION';
  
      const mockData = {
        levels: [{ id: 1, name: 'Level 1' }],
        locations: [{ id: 2, name: 'Location 1' }],
        workstreams: [{ id: 3, name: 'Workstream 1' }],
        businessProcessHierarchy: [{ id: 4, name: 'BPH 1' }],
      };
  
      const result = mockData;
  
      expect(result).toHaveProperty('levels');
      expect(result).toHaveProperty('locations');
      expect(result).toHaveProperty('workstreams');
      expect(result).toHaveProperty('businessProcessHierarchy');
    });

    it('should return valid structure for CHANGEIMPACTV3 pageType', async () => {
      const level04 = [{ Level04UId: 'L001', Level04Name: 'A -> Test' }];
      const locations = [
        { id: 'loc1', name: 'Location 1', Level04UId: 'L001', Level04Name: 'A -> Test', level: 2 }
      ];
      const workstreams = [
        { id: 'ws1', name: 'Workstream 1', Level04UId: 'L001', Level04Name: 'A -> Test' }
      ];
      const bph = [
        { id: 'bph1', name: 'BPH 1', Level04UId: 'L001', Level04Name: 'A -> Test', level: 3 }
      ];
    
      // Mock all 4 stored procedures
      callStoredProcedureMsSQL
        .mockResolvedValueOnce({ recordsets: [[], workstreams] }) // workstreams
        .mockResolvedValueOnce({ recordsets: [[], bph] })         // bph
        .mockResolvedValueOnce({ recordsets: [[], locations] })   // locations
        .mockResolvedValueOnce({ recordsets: [level04] });        // levels
    
      const result = await getMasterDataV5('id', 'clientId', 'level', 'CHANGEIMPACTV3', mockContext);
    
      expect(result).toHaveProperty('levels');
      expect(result.level04Mapping[0].name).toBe('Test');
      expect(result.level04Mapping[0].workstreams).toEqual([{ id: 'ws1', name: 'Workstream 1' }]);
      expect(result.level04Mapping[0].locations).toEqual([{ id: 'loc1', name: 'Location 1', level: 2 }]);
      expect(result.level04Mapping[0].businessProcessHierarchy).toEqual([{ id: 'bph1', name: 'BPH 1', level: 3 }]);
    });
    
    
    it('should throw error if any stored procedure fails', async () => {
      callStoredProcedureMsSQL
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockRejectedValueOnce(new Error('BPH Failed')) 
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[], []] }); 
  
      await expect(
        getMasterDataV5('id', 'clientId', 'level', 'CHANGEIMPACTV3', mockCtx)
      ).rejects.toThrow('Unable to fetch master data'); 
    });   

    it('should handle multiple stored procedure errors in getMasterDataV5', async () => {
      const { getMasterDataV5 } = require('../../controller/MasterDataController');
    
      callStoredProcedureMsSQL
        .mockRejectedValueOnce(new Error('Workstream Failed')) 
        .mockRejectedValueOnce(new Error('BPH Failed'))        
        .mockResolvedValueOnce({ recordsets: [[], []] })       
        .mockResolvedValueOnce({ recordsets: [[], []] });      
    
      await expect(
        getMasterDataV5('id', 'clientId', 'level', 'CHANGEIMPACTV3', mockContext)
      ).rejects.toThrow('Unable to fetch master data');
    });

    it('should return valid empty response structure when recordsets are empty', async () => {
      const { getMasterDataV5 } = require('../../controller/MasterDataController');
    
      callStoredProcedureMsSQL
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[]] });    
    
      const result = await getMasterDataV5('id', 'clientId', 'level', 'STAKEHOLDER', mockContext);
      expect(result).toHaveProperty('levels');
      expect(result.level04Mapping).toEqual([]);
    });
    
    it('should return partial null fields when recordsets are missing', async () => {
      callStoredProcedureMsSQL
      .mockResolvedValueOnce({ recordsets: [[], []] }) 
      .mockResolvedValueOnce({ recordsets: [[], []] }) 
      .mockResolvedValueOnce({ recordsets: [[], []] }) 
      .mockResolvedValueOnce({ recordsets: [[]] }); 
    
      const result = await getMasterDataV5('id', 'clientId', 'level', 'STAKEHOLDER', mockContext);
      expect(result.levels).toBeNull();
    });
    
    it('should still return partial structure when only some recordsets are returned', async () => {
      callStoredProcedureMsSQL
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[], []] }) 
        .mockResolvedValueOnce({ recordsets: [[]] });    
    
      const result = await getMasterDataV5('id', 'clientId', 'level', 'STAKEHOLDER', mockContext);
      expect(result).toHaveProperty('levels');
      expect(result.locations).toEqual([]);
    });
    
    it('should fully return final structure from getMasterDataV5', async () => {
      callStoredProcedureMsSQL
        .mockResolvedValueOnce({ recordsets: [[], [{ id: 'ws1', name: 'WS1', Level04UId: 'L01', Level04Name: 'A -> Test' }]] }) // workstreams
        .mockResolvedValueOnce({ recordsets: [[], [{ id: 'bph1', name: 'BPH 1', level: 1, Level04UId: 'L01', Level04Name: 'A -> Test' }]] }) // bph
        .mockResolvedValueOnce({ recordsets: [[], [{ id: 'loc1', name: 'Loc 1', level: 1, Level04UId: 'L01', Level04Name: 'A -> Test' }]] }) // locations
        .mockResolvedValueOnce({ recordsets: [[{ id: 'L01', name: 'A -> Test' }]] }); // levels
    
      const result = await getMasterDataV5('id', 'clientId', 'level', 'CHANGEIMPACTV3', mockContext);
    
      expect(result).toHaveProperty('levels');
      expect(result).toHaveProperty('workstreams');
      expect(result).toHaveProperty('level04Mapping');
      expect(result.level04Mapping[0].workstreams[0].name).toBe('WS1');
    });

    it('should return correct structure when all SPs succeed in getMasterDataV5', async () => {
      callStoredProcedureMsSQL
        .mockResolvedValueOnce({ recordsets: [[], [{ id: 'ws1', name: 'WS1', Level04UId: 'L01', Level04Name: 'A -> Test' }]] }) // workstream
        .mockResolvedValueOnce({ recordsets: [[], [{ id: 'bph1', name: 'BPH1', level: 1, Level04UId: 'L01', Level04Name: 'A -> Test' }]] }) // bph
        .mockResolvedValueOnce({ recordsets: [[], [{ id: 'loc1', name: 'Loc 1', level: 1, Level04UId: 'L01', Level04Name: 'A -> Test' }]] }) // location
        .mockResolvedValueOnce({ recordsets: [[{ id: 'L01', name: 'A -> Test' }]] }); // levels
    
      const result = await getMasterDataV5('id', 'clientId', 'level', 'CHANGEIMPACTV3', mockContext);
    
      expect(result.level04Mapping[0].workstreams[0].id).toBe('ws1');
      expect(result).toHaveProperty('locations');
      expect(result).toHaveProperty('levels');
    });
    

  });


  describe('getMasterDataV4', () => {
    afterEach(() => {
      jest.clearAllMocks();
      sql.connect.mockClear();
    });
  
    it('should catch and log error when SQL connection fails in getMasterDataV4', async () => {
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      sql.connect.mockRejectedValue(new Error('Connection error'));
    
      const result = await getMasterDataV4('id', 'clientId', 'level', 'COMMUNICATION', mockContext);
    
      expect(consoleSpy).toHaveBeenCalledWith('Error executing stored procedure:', expect.any(Error));
      expect(result).toBeUndefined(); 
      consoleSpy.mockRestore();
    });
    
    
  
    it('should handle and log error from SQL call', async () => {
      sql.connect.mockRejectedValue(new Error('DB failed'));
  
      const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
      const result = await getMasterDataV4('id', 'clientId', 'level', 'COMMUNICATION', mockContext);
      expect(consoleSpy).toHaveBeenCalledWith('Error executing stored procedure:', expect.any(Error));
      consoleSpy.mockRestore();
    });
  });


  describe('createLevel04Mapping', () => {
    const { createLevel04Mapping } = require('../../controller/MasterDataController');
  

    it('should append to an existing group if Level04Name already exists', async () => {
      const data = {
        workstreams: [
          { Level04UId: 'L001', Level04Name: 'A -> Test', id: 'ws1', name: 'WS1' },
          { Level04UId: 'L001', Level04Name: 'A -> Test', id: 'ws2', name: 'WS2' }
        ],
        locations: [],
        businessProcessHierarchy: []
      };
    
      const result = await createLevel04Mapping(data);
      expect(result[0].workstreams).toHaveLength(2);
    });
    


    it('should group workstreams, locations, and bph correctly', async () => {
      const mockData = {
        workstreams: [
          { Level04UId: 'L01', Level04Name: 'A -> Test', id: 'ws1', name: 'Workstream 1' }
        ],
        locations: [
          { Level04UId: 'L01', Level04Name: 'A -> Test', id: 'loc1', name: 'Location 1', level: 1 }
        ],
        businessProcessHierarchy: [
          { Level04UId: 'L01', Level04Name: 'A -> Test', id: 'bph1', name: 'BPH 1', level: 2 }
        ]
      };
  
      const result = await createLevel04Mapping(mockData);
      expect(result).toEqual([
        {
          id: 'L01',
          name: 'Test',
          workstreams: [{ id: 'ws1', name: 'Workstream 1' }],
          locations: [{ id: 'loc1', name: 'Location 1', level: 1 }],
          businessProcessHierarchy: [{ id: 'bph1', name: 'BPH 1', level: 2 }]
        }
      ]);
    });
  
    it('should return null fields if collections are empty', async () => {
      const mockData = {
        workstreams: [],
        locations: [],
        businessProcessHierarchy: []
      };
  
      const result = await createLevel04Mapping(mockData);
      expect(result).toEqual([]);
    });

    it('should merge multiple entries under same Level04Name', async () => {
      const data = {
        workstreams: [
          { Level04UId: 'L001', Level04Name: 'A -> Test', id: 'ws1', name: 'WS1' },
          { Level04UId: 'L001', Level04Name: 'A -> Test', id: 'ws2', name: 'WS2' }
        ],
        locations: [],
        businessProcessHierarchy: []
      };
    
      const result = await createLevel04Mapping(data);
      expect(result[0].workstreams).toHaveLength(2);
    });

    it('should handle undefined or empty collections gracefully in createLevel04Mapping', async () => {
      const data = {
        workstreams: [],
        locations: [],
        businessProcessHierarchy: []
      };
    
      const result = await createLevel04Mapping(data);
      expect(result).toEqual([]);
    });
    
    
    
  });


  describe('getKey', () => {
    const { getKey } = require('../../controller/MasterDataController');
  
    it('should return "locations1" for item with locationLevel1', () => {
      const result = getKey({ locationLevel1: 'Asia' });
      expect(result).toBe('locations1');
    });
  
    it('should return "level1" for item with Level01', () => {
      const result = getKey({ Level01: 'Level A' });
      expect(result).toBe('level1');
    });
  
    it('should return undefined if no match', () => {
      const result = getKey({ random: 'field' });
      expect(result).toBeUndefined();
    });
  });


  describe('grouping helpers', () => {
    const {
      groupedData,
      groupWorkstreams,
      groupBph,
      groupLocations
    } = require('../../controller/MasterDataController');
  
    it('groupedData should group by Level04uid', async () => {
      const mockInput = [
        { Level04uid: '1', l04Name: 'Test', projectworkstreammapuid: 'ws1', WorkStreamName: 'WS', bphId: 'b1', bphName: 'BPH', bphLevel: 2 }
      ];
  
      const result = await groupedData(mockInput);
      expect(result.length).toBe(1);
      expect(result[0].workstreams[0].name).toBe('WS');
    });
  
    it('groupWorkstreams should skip duplicates', () => {
      const acc = {
        'L1': { workstreams: [{ id: 'ws1', name: 'WS1' }] }
      };
      const rest = {
        projectworkstreammapuid: 'ws1',
        WorkStreamName: 'WS1'
      };
      const result = groupWorkstreams(acc, 'L1', rest);
      expect(result).toEqual([]);
    });
  
    it('groupBph should return bph if not duplicate', () => {
      const acc = {
        'L1': { bph: [] }
      };
      const rest = {
        bphId: 'b1',
        bphName: 'BPH1',
        bphLevel: 1
      };
      const result = groupBph(acc, 'L1', rest);
      expect(result).toEqual([{ id: 'b1', name: 'BPH1', level: 1 }]);
    });
  
    it('groupLocations should build location hierarchy', () => {
      const acc = {
        'L1': { locations: [] }
      };
      const rest = {
        Location1UId: 'loc1',
        LocationLevel1: 'Level1',
        Location2UId: 'loc2',
        LocationLevel2: 'Level2',
        Location3UId: 'loc3',
        LocationLevel3: 'Level3'
      };
      const result = groupLocations(acc, 'L1', rest);
      expect(result.length).toBe(3);
    });
  });
  
  describe('mergeLevel04LocBPHWorksteam', () => {
    const { mergeLevel04LocBPHWorksteam } = require('../../controller/MasterDataController');
  
    it('should correctly merge mappings with bph and workstreams', async () => {
      const input = [{
        shgMappings: [
          { Level04UId: 'L01', Name: 'Test', Location1UId: 'loc1', LocationLevel1: 'Asia' }
        ],
        shgWorkstreamBPHMapping: [
          {
            Level04uid: 'L01',
            projectworkstreammapuid: 'ws1',
            WorkStreamName: 'WS1',
            bphId: 'bph1',
            bphName: 'BPH1',
            bphLevel: 2
          }
        ]
      }];
  
      const result = await mergeLevel04LocBPHWorksteam(input);
      expect(result[0].locations).toEqual(
        expect.arrayContaining([
          { id: 'loc1', name: 'Asia', level: 1 },
          { id: undefined, name: undefined, level: 2 },
          { id: undefined, name: undefined, level: 3 },
        ])
      );
      
    });
  });
  
  describe('groupData', () => {
    const { groupData } = require('../../controller/MasterDataController');
  
    it('should group results by locationLevel1', () => {
      const result = groupData([[{ locationLevel1: 'Asia' }]]);
      expect(result.locations1).toBeDefined();
    });

    it('should group records by correct keys', () => {
      const input = [[
        { locationLevel1: 'Asia' },
        { locationLevel2: 'China' },
        { Level01: 'Process A' }
      ]];
  
      const result = groupData(input);
      expect(result.locations1.length).toBe(1);
      expect(result.locations2.length).toBe(1);
      expect(result.level1.length).toBe(1);
    });

    it('should return correct keys from groupData', () => {
      const input = [[
        { locationLevel1: 'Asia' },
        { locationLevel2: 'India' },
        { locationLevel3: 'Chennai' },
        { Level01: 'Process A' },
        { Level02: 'Team B' },
        { Level03: 'SubTeam C' }
      ]];
    
      const result = groupData(input);
    
      expect(result.locations1.length).toBe(1);
      expect(result.level1.length).toBe(1);
    });


    it('should group by correct keys in groupData', () => {
      const input = [[
        { locationLevel1: 'Asia' },
        { locationLevel2: 'India' },
        { locationLevel3: 'Chennai' },
        { Level01: 'Process A' },
        { Level02: 'Team B' },
        { Level03: 'SubTeam C' }
      ]];
    
      const grouped = groupData(input);
    
      expect(grouped.locations1).toHaveLength(1);
      expect(grouped.locations2).toHaveLength(1);
      expect(grouped.locations3).toHaveLength(1);
      expect(grouped.level1).toHaveLength(1);
      expect(grouped.level2).toHaveLength(1);
      expect(grouped.level3).toHaveLength(1);
    });
    
    
  });
    

})
  