const { 
  getHighestChangeImpactCurrentMonthV2,
  getMostImpactedStakeholderGroupV2,
  getHighestChangeImpactCurrentMonthV3,
  getMostImpactedCategoryCurrentMonthV2,
  getMostImpactedStakeholderGroupV3 
} = require("../../services/insights/change-impact-insights");

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  callStoredProcedure: jest.fn(),
  callStoredProcedureMsSQL: jest.fn(),
  webjobAppInsightLogger: { trackTrace: jest.fn() },
  mostImpactedStakeholderGroupV2: jest.fn(),
  highestChangeImpactCurrentMonthV2: jest.fn(),
  CustomError: jest.fn(function (message, status, meta) {
    this.message = message;
    this.status = status;
    this.meta = meta;
  }),
  InternalError: jest.fn(function (message) {
    this.message = message;
  })
}));

jest.mock('../../config/mssqldatabase', () => ({
  getRequest: jest.fn(() => ({
    query: jest.fn().mockResolvedValue({ recordset: [] }),
    execute: jest.fn().mockResolvedValue({ recordsets: [] }),
  })),
  executeQuery: jest.fn()
}));

jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize");
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: { RAW: "raw" },
  };
});

const mssqlDB = require("../../config/mssqldatabase");
const sequelize = require("../../config/mockSequelize");
const {
  callStoredProcedure,
  callStoredProcedureMsSQL,
  webjobAppInsightLogger,
  mostImpactedStakeholderGroupV2,
  highestChangeImpactCurrentMonthV2,
  CustomError,
  InternalError
} = require('@cp/common');

const { API_ROLES } = require("@cp/common");

const mockContext = {
  roles: [API_ROLES.EnterpriseAdminEditor],
  userInfoUId: "myUserId",
};
const ctx = { traceId: 'test-trace-id' };


describe('getHighestChangeImpactCurrentMonthV2', () => {
  const mockCtx = {};
  const mockSequelize = {};

  it('should return null if stored proc returns empty', async () => {
    callStoredProcedure.mockResolvedValue([[]]);

    const result = await getHighestChangeImpactCurrentMonthV2('123', 'PROGRAM', mockSequelize, mockCtx);
    expect(result).toBeNull();
  });

  it('should return CI object if data is present', async () => {
      callStoredProcedure.mockResolvedValue([
        [{ stakeholder_ids: 'shg', ProjectId: 'proj' }]
      ]);
      highestChangeImpactCurrentMonthV2.mockReturnValue([
        { id: 'ci1', Label: 'My CI', projectId: 'proj' }
      ]);
      const result = await getHighestChangeImpactCurrentMonthV2('id', 'PROGRAM', sequelize, ctx);
      expect(result).toHaveProperty('id');
      expect(result).toHaveProperty('name', 'My CI');
      expect(result).toHaveProperty('projectId');
    });

  it('should throw formatted error on failure', async () => {
    callStoredProcedure.mockRejectedValue(new Error('Boom'));
    await expect(
      getHighestChangeImpactCurrentMonthV2('123', 'PROGRAM', mockSequelize, mockCtx)
    ).rejects.toThrow(/getHighestChangeImpactCurrentMonthV2/);
  });
});
describe('getHighestChangeImpactCurrentMonthV3', () => {
  const ctx = 'test';
  const request = {};
  const id = '123';
  const level = 'PROGRAM';
  const period = 'current';

  beforeEach(() => {
    mssqlDB.getRequest.mockResolvedValue(request);
  });

  it('should return processed top 5 items from highestChangeImpactCurrentMonthV3', async () => {
      const mockResult = {
        recordsets: [
          [ // CI data
            { change_impact_id: 1, title: 'CI A', ProjectId: 'p1', pptavg: 3, pptavg_category: 'High', risk_avg_prod: 2, risk_category: 'Medium' }
          ],
          [ // SHG
            { changeimpactid: 1, stakeholders_count: 10, stakeholders_impacted: '11-50' }
          ],
          [ // Comms
            { changeimpactid: 1, comms_count: 3 }
          ],
          [ // Interventions
            { changeimpactid: 1, intervention_count: 2 }
          ],
          [ // Subcategories
            { changeimpactid: 1, people: 5, leadership: 4, process: 2 }
          ]
        ]
      };
    
      mssqlDB.getRequest.mockResolvedValue({});
      callStoredProcedureMsSQL.mockResolvedValue(mockResult);
    
      const result = await getHighestChangeImpactCurrentMonthV3('123', 'PROGRAM', 'CURRENT', mssqlDB, ctx);
    
      expect(result).toBeDefined();
      expect(result[0]).toHaveProperty('id', 1);
      expect(result[0]).toHaveProperty('name', 'CI A');
      expect(result[0]).toHaveProperty('mostImpactedSubCategory');
    });
    

  it('should return null if recordsets are empty', async () => {
    callStoredProcedureMsSQL.mockResolvedValue({ recordsets: [] });

    const result = await getHighestChangeImpactCurrentMonthV3(id, level, period, mssqlDB, ctx);
    expect(result).toBeNull();
  });

  it('should return null if recordsets is undefined', async () => {
    callStoredProcedureMsSQL.mockResolvedValue({});
    const result = await getHighestChangeImpactCurrentMonthV3(id, level, period, mssqlDB, ctx);
    expect(result).toBeNull();
  });

  it('should throw formatted error if fails', async () => {
    callStoredProcedureMsSQL.mockRejectedValue(new Error('fail'));
    await expect(
      getHighestChangeImpactCurrentMonthV3(id, level, period, mssqlDB, ctx)
    ).rejects.toThrow(/getHighestChangeImpactCurrentMonthV3/);
  });
});


describe('getMostImpactedStakeholderGroupV2', () => {
  const ctx = '';
  const mockSequelize = {};

  it('should log and return SHG with Label in getMostImpactedStakeholderGroupV2', async () => {
      const result = [{ id: 'shg1', Label: 'Finance', estimateNoOfEmployees: '101-500' }];
    
      callStoredProcedure.mockResolvedValue([result]);
      mostImpactedStakeholderGroupV2.mockReturnValue(result[0]);
    
      const res = await getMostImpactedStakeholderGroupV2('123', 'PROGRAM', sequelize, ctx);
      expect(res).toEqual(result[0]);
    });

    it('should throw formatted error from getMostImpactedStakeholderGroupV2', async () => {
      callStoredProcedure.mockRejectedValue(new Error('boom'));
      await expect(getMostImpactedStakeholderGroupV2('id', 'PROGRAM', sequelize)).rejects.toThrow(/boom/);
    });
    
    

    it('should return null if stakeholder group result is empty', async () => {
      callStoredProcedure.mockResolvedValue([[]]);
    
      const res = await getMostImpactedStakeholderGroupV2('123', 'PROGRAM', sequelize, ctx);
      expect(res).toBeNull();
    });
    

  it('should return null if result is empty', async () => {
    callStoredProcedure.mockResolvedValue([[]]);
    const result = await getMostImpactedStakeholderGroupV2('id', 'PROGRAM', mockSequelize, ctx);
    expect(result).toBeNull();
  });

  it('should return first result if present', async () => {
      const mockResult = [
        { id: 'shg1', Label: 'Top SHG', estimateNoOfEmployees: '101-500' }
      ];
      const expected = { id: 'shg1', Label: 'Top SHG' };
  
      callStoredProcedure.mockResolvedValue([mockResult]);
  
      mostImpactedStakeholderGroupV2.mockReturnValue(expected);
  
      const result = await getMostImpactedStakeholderGroupV2('id', 'PROGRAM', sequelize, ctx);
  
      expect(result).toEqual(expected);
    });

  it('should throw formatted error if fails', async () => {
    callStoredProcedure.mockRejectedValue(new Error('fail'));
    await expect(
      getMostImpactedStakeholderGroupV2('id', 'PROGRAM', mockSequelize, ctx)
    ).rejects.toThrow(/getMostImpactedStakeholderGroupV2/);
  });
});


describe('getMostImpactedCategoryCurrentMonthV2', () => {
  const ctx = '';
  const mockSequelize = {};
  const COUNT_OF_IMPACTS = 'Count of impacts per category';
  const MOST_CI_MONTH = 'Most Change Impact';

  it('should return null if count is 0', async () => {
    callStoredProcedure.mockResolvedValue([
      [{ [COUNT_OF_IMPACTS]: 0 }]
    ]);
    const result = await getMostImpactedCategoryCurrentMonthV2('id', 'PROGRAM', mockSequelize, ctx);
    expect(result).toBeNull();
  });

  it('should return transformed category object when count > 0', async () => {
      const mockRaw = [{
        MostCIThisMonth: 'Leadership',
        'Count of impacts per category': 10
      }];
    
      callStoredProcedure.mockResolvedValue([mockRaw]);
    
      const result = await getMostImpactedCategoryCurrentMonthV2('id', 'PROGRAM', sequelize, ctx);
    
      expect(result).not.toBeNull();
      expect(result.count).toBe(10);
      expect(result.name).toBe('Leadership');
    });
    
    
    

  it('should throw formatted error on fail', async () => {
    callStoredProcedure.mockRejectedValue(new Error('bad'));
    await expect(
      getMostImpactedCategoryCurrentMonthV2('id', 'PROGRAM', mockSequelize, ctx)
    ).rejects.toThrow(/getMostImpactedCategoryCurrentMonthV2/);
  });
});


describe('getMostImpactedStakeholderGroupV3', () => {
  const ctx = '';
  const mockSequelize = {};

  it('should return SHG with highest emp range if multiple have same totalSum', async () => {
      const result = [
        { id: 'shg1', name: 'A', totalSum: 10, ciCount: 2, estimateNoOfEmployees: '[1-10]' },
        { id: 'shg2', name: 'B', totalSum: 10, ciCount: 2, estimateNoOfEmployees: '[5001-5001]' },
      ];
    
      callStoredProcedure.mockResolvedValue([result]);
    
      const res = await getMostImpactedStakeholderGroupV3('123', 'PROJECT', sequelize, ctx);
      expect(res).toEqual({ id: 'shg2', name: 'B' }); // Higher empRange wins
    });
    

  it('should return null if result is empty', async () => {
    callStoredProcedure.mockResolvedValue([[]]);
    const result = await getMostImpactedStakeholderGroupV3('id', 'PROJECT', mockSequelize, ctx);
    expect(result).toBeNull();
  });

  it('should return single highest score item', async () => {
    const data = [{ id: 'a', name: 'Group A', totalSum: 10 }];
    callStoredProcedure.mockResolvedValue([data]);
    const result = await getMostImpactedStakeholderGroupV3('id', 'PROJECT', mockSequelize, ctx);
    expect(result).toEqual({ id: 'a', name: 'Group A' });
  });

  it('should throw formatted error on fail', async () => {
    callStoredProcedure.mockRejectedValue(new Error('oops'));
    await expect(
      getMostImpactedStakeholderGroupV3('id', 'PROJECT', mockSequelize, ctx)
    ).rejects.toThrow(/getMostImpactedStakeholderGroupV3/);
  });
});
        