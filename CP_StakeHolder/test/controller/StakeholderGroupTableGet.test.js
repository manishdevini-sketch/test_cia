const { API_ROLES } = require('@cp/common')
const sequelize = require('../../config/database')
const { findAll,findAllV2, findAllV3, findAllV4 ,normalizeScores,updateStakeholderGroup } = require('../../controller/StakeholderGroupTable')
const mssqlDB = require('../../config/mssqldatabase');
const  { executeQuery}  = require("../../config/mssqldatabase");
const { stakeholderTableV4RedisKey } = require('../../utils/redis-key');
const redis = require('../../redis');
const Constant = require('../../config/constant');



jest.mock('../../config/mssqldatabase', () => ({
  getRequest: jest.fn().mockReturnValue({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValueOnce({
      recordset: [{ success: true }],  
    }),
  }),

  executeQuery: jest.fn().mockReturnValue({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    parameters: jest.fn().mockReturnThis(),
    query: jest.fn()
      .mockResolvedValueOnce({
        recordset: [{ success: true }],  
      })
      .mockResolvedValueOnce({
        recordset: [],  
      })
      .mockRejectedValueOnce(new Error('DB Query Failed')),  
  }),
}));

jest.mock('../../config/database', () => {
    const originalModule = jest.requireActual('../../config/mockSequelize')
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: 'raw',
        },
    }
})

jest.mock('@cp/common', () => {
    const originalModule = jest.requireActual("@cp/common");
    return {
      ...originalModule,
      callStoredProcedure: jest.fn(),
      callStoredProcedureMsSQL: jest.fn(),
    };
  })




const mockContext = {
    log: jest.fn(),
    roles: [API_ROLES.SuperAdmin],
    userInfoUId: 'myUserId',
}

const resultFinalResult = [
    {
            orgLevel4: {
                stakeholder: "PartTest",
                stakeholderUid: "B495729A-BD6F-484C-92FA-F39A8CC51A21"
            },
            id: "SG-8081",
            numEmployees: "[1-10]",
            influence: "Low",
            involvement: "Low",
            ciPeople: null,
            ciProcess: null,
            ciTechnology: null,
            orgLevel1: [
                {
                    organizationUid: "9FCEDBC0-11AE-4E75-BE7B-64075A644D59",
                    organization: "Business Process Teams"
                }
            ],
            orgLevel2: [
                {
                    businessAreaUid: "30D522CB-2141-480A-9335-94038EB9CA89",
                    businessArea: "Finance Team"
                }
            ],
            orgLevel3: [
                {
                    subBusinessAreaUid: "F9CAA0F0-25E0-4AFD-B580-7652EC4A75C0",
                    subBusinessArea: "Accounting"
                }
            ],
            persona: null,
            description: "Desc",
            motValueDrivers: "Om",
            barriers: "Nothing",
            locationLvl1: [
                {
                    location1Uid: "52A3BEC0-A61D-407B-81A2-DEBE333C8DB0",
                    location1: "Africa"
                }
            ],
            locationLvl2: [
                {
                    location2Uid: "FCB3A694-A8B5-4A31-BD46-A2192D45001E",
                    location2: "Nigeria"
                }
            ],
            locationLvl3: [
                {
                    location3Uid: "DFA428FD-022F-4F95-88D5-5E8A0DF71AE6",
                    location3: "Abuja"
                }
            ],
            link: null,
            zoneMap: null,
            numLinkedCI: null,
            numLinkedComms: 2,
            workstream: [
                {
                    workstreamUid: "F7B7BAE5-91CF-4973-9B2E-2E3AA3BF278C",
                    workstream: "June work"
                }
            ],
            teamPerformance: null        
    }
]

describe('StakeholderGroupTableGet',() => {
describe('updateStakeholderGroup', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

 it('should throw a custom error for database query failures', async () => {
    jest.spyOn(sequelize, 'query').mockRejectedValue(new Error('DB Query Failed'));
    
    await expect(updateStakeholderGroup({ level04UId: 'existing' })).rejects.toThrow('DB Query Failed');
  });

  it('should throw error if stakeholder group not found', async () => {
    const sequelize = require('../../config/database');
    sequelize.query.mockResolvedValueOnce(null);

    await expect(updateStakeholderGroup({ level04UId: 'missing-uuid' }))
      .rejects
      .toThrow();
  });

  it('should throw custom error if OutputCode is 500', async () => {
    const mockErrorResponse = [{ Output_JSON: JSON.stringify([{ OutputCode: 500, OutputMessage: 'Update Failed' }]) }];
    const sequelize = require('../../config/database');
    sequelize.query.mockResolvedValueOnce(mockErrorResponse);

    await expect(updateStakeholderGroup({ level04UId: 'error-uuid' }))
      .rejects
      .toThrow('Update Failed');
  });
});

describe('StakeholderGroupTable Controller', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('findAll', () => {
    it('failure scenario', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      const { callStoredProcedure } = require('@cp/common');
      callStoredProcedure.mockRejectedValueOnce(new Error('Error'));
  
      await expect(findAll(mockContext, 1, 'PROGRAM')).rejects.toThrow(Error);
  });
  
  
    it('should throw an error if the stored procedure fails', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      const { callStoredProcedure } = require('@cp/common');
      callStoredProcedure.mockRejectedValueOnce(new Error('Error'));
  
      await expect(findAll(mockContext, 1, 'PROGRAM')).rejects.toThrow(Error);
    });

    it('should handle empty result properly', async () => {
      const mockContext = { log: jest.fn() };
  
      mssqlDB.getRequest.mockResolvedValueOnce({ recordset: [] });
  
      await findAll(mockContext);
  
      expect(mockContext.log).toHaveBeenCalledWith('Error at Get StakeholderTable:');
    });
  
    it('should handle valid request', async () => {
      const mockContext = { log: jest.fn() };
  
      mssqlDB.getRequest.mockResolvedValueOnce({ recordset: [{ success: true }] });
  
      const result = await findAll(mockContext);
      expect(result).toEqual([{ success: true }]);
    });
  
    it('should handle query failure', async () => {
      const mockContext = { log: jest.fn() };
  
      mssqlDB.getRequest.mockRejectedValueOnce(new Error('Query Failed'));
  
      await expect(findAll(mockContext)).rejects.toThrow('Query Failed');
      expect(mockContext.log).toHaveBeenCalledWith('Error at Get StakeholderTable: Error: Query Failed');
    });


  });
  

  describe('findAllV2', () => {
    it('should call stored procedure and return transformed result if not cached', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      const { callStoredProcedure } = require('@cp/common');
      callStoredProcedure.mockResolvedValueOnce([resultFinalResult]);
  
      jest.spyOn(require('../../controller/StakeholderController'), 'getISSAndTGPSResultsV2').mockResolvedValue([new Map(), new Map()]);
  
      const result = await findAllV2(mockContext, 1, 'PROGRAM');
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  
    it('should throw an error if the stored procedure fails', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      const { callStoredProcedure } = require('@cp/common');
      callStoredProcedure.mockRejectedValueOnce(new Error('Error'));
  
      await expect(findAllV2(mockContext, 1, 'PROGRAM')).rejects.toThrow(Error);
    });
  });
  
  describe('findAllV3', () => {
    it('should call stored procedure and return transformed result if not cached', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      const { callStoredProcedure } = require('@cp/common');
      callStoredProcedure.mockResolvedValueOnce([resultFinalResult]);
  
      jest.spyOn(require('../../controller/StakeholderController'), 'getISSAndTGPSResultsV2').mockResolvedValue([new Map(), new Map()]);
  
      const result = await findAllV3({ context: mockContext, id: 1, level: 'PROGRAM' });
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  
    it('should throw an error if the stored procedure fails', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      const { callStoredProcedure } = require('@cp/common');
      callStoredProcedure.mockRejectedValueOnce(new Error('Error'));
  
      await expect(findAllV3({ context: mockContext, id: 1, level: 'PROGRAM' })).rejects.toThrow(Error);
    });
  });
  

  describe('findAllV4', () => {
    it('should call stored procedure and normalize scores correctly', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      mssqlDB.executeQuery.mockResolvedValueOnce([
        {
          ciScorePeople: 3,
          ciScoreProcess: 3,
          ciScoreTech: 3,
        },
      ]);
  
      jest.spyOn(require('../../controller/StakeholderController'), 'getISSAndTGPSResultsV2').mockResolvedValue([new Map(), new Map()]);
  
      const result = await findAllV4({ context: mockContext, id: 1, level: 'PROGRAM' });
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  
    it('should throw an error if the stored procedure fails', async () => {
      const { redis } = require('../../redis');
      redis.get = jest.fn().mockResolvedValueOnce(null);
  
      mssqlDB.executeQuery.mockRejectedValueOnce(new Error('MSSQL Error'));
  
      await expect(findAllV4({ context: mockContext, id: 1, level: 'PROGRAM' })).rejects.toThrow(Error);
    });
  });
  

  describe('updateStakeholderGroup', () => {
    it('should throw an error if stakeholder group does not exist', async () => {
      sequelize.query.mockResolvedValueOnce(null);

      await expect(updateStakeholderGroup({ level04UId: 'id' })).rejects.toThrow();
    });

    it('should update stakeholder group successfully', async () => {
      sequelize.query.mockResolvedValueOnce([{ name: 'Test' }]);
      sequelize.query.mockResolvedValueOnce([[{ Output_JSON: JSON.stringify([{ OutputCode: 200, OutputMessage: 'Success' }]) }]]);

      const result = await updateStakeholderGroup({ level04UId: 'id' });
      expect(result).toBe('Success');
    });

    it('should throw custom error if output code is 500', async () => {
      sequelize.query.mockResolvedValueOnce([{ name: 'Test' }]);
      sequelize.query.mockResolvedValueOnce([[{ Output_JSON: JSON.stringify([{ OutputCode: 500, OutputMessage: 'Custom Error' }]) }]]);

      await expect(updateStakeholderGroup({ level04UId: 'id' })).rejects.toThrow('Custom Error');
    });

    it('should throw error if sequelize query fails', async () => {
      sequelize.query.mockRejectedValueOnce(new Error('Sequelize Error'));

      await expect(updateStakeholderGroup({ level04UId: 'id' })).rejects.toThrow('Sequelize Error');
    });
  });
});

describe('normalizeScores', () => {
  it('should return null if score is null', () => {
    expect(normalizeScores(null, 0, 5)).toBeNull();
  });

  it('should return "Medium" if min and max are the same', () => {
    expect(normalizeScores(3, 3, 3)).toBe('Medium');
  });

  it('should return "Very High" for scores >= 4.01', () => {
    expect(normalizeScores(4.5, 0, 5)).toBe('Very High');
  });

  it('should return "High" for scores >= 3.01', () => {
    expect(normalizeScores(3.2, 0, 5)).toBe('High');
  });

  it('should return "Medium" for scores >= 2.01', () => {
    expect(normalizeScores(2.5, 0, 5)).toBe('Medium');
  });

  it('should return "Low" for scores >= 1.01', () => {
    expect(normalizeScores(1.5, 0, 5)).toBe('Low');
  });

  it('should return "Very Low" for scores >= 0.01', () => {
    expect(normalizeScores(0.5, 0, 5)).toBe('Very Low');
  });

  it('should return "No Impact" for scores < 0.01', () => {
    expect(normalizeScores(0, 0, 5)).toBe('No Impact');
  });
});

describe('normalizeScores', () => {
  it('should return "Medium" if min and max are equal', () => {
    expect(normalizeScores(3, 3, 3)).toBe('Medium'); 
  });

  it('should return null if score is null', () => {
    expect(normalizeScores(null, 0, 5)).toBeNull(); 
  });

  it('should return "Very High" for score > 4.01', () => {
    expect(normalizeScores(4.5, 0, 5)).toBe('Very High'); 
  });

  it('should return "High" for score > 3.01', () => {
    expect(normalizeScores(3.2, 0, 5)).toBe('High'); 
  });

  it('should return "Medium" for score > 2.01', () => {
    expect(normalizeScores(2.5, 0, 5)).toBe('Medium');
  });

  it('should return "Low" for score > 1.01', () => {
    expect(normalizeScores(1.5, 0, 5)).toBe('Low');
  });

  it('should return "Very Low" for score > 0.01', () => {
    expect(normalizeScores(0.5, 0, 5)).toBe('Very Low');
  });

  it('should return "No Impact" for score <= 0', () => {
    expect(normalizeScores(0, 0, 5)).toBe('No Impact'); 
  });
});


describe('updateStakeholderGroup', () => {
  
  it('should throw an error when Level04 record does not exist', async () => {
    jest.spyOn(sequelize, 'query').mockRejectedValueOnce(new Error('Level04UId does not exists!'));

    await expect(updateStakeholderGroup({ level04UId: 'nonexistent' }))
      .rejects
      .toThrow('Level04UId does not exists!');
  });

  it('should throw a custom error for database query failures', async () => {
    // Mock the query to simulate a database failure
    jest.spyOn(sequelize, 'query').mockRejectedValueOnce(new Error('DB Query Failed'));

    // Call the function and assert that the database error is thrown
    await expect(updateStakeholderGroup({ level04UId: 'existing' }))
      .rejects
      .toThrow('DB Query Failed');
  });

  it('should update stakeholder group successfully when data is valid', async () => {
    jest.spyOn(sequelize, 'query').mockResolvedValueOnce([{ OutputCode: 200, OutputMessage: 'Success' }]);

    const result = await updateStakeholderGroup({ level04UId: 'existing', Name: 'Test Group' });
    expect(result).toBe('Success');
  });
});



describe('executeQuery', () => {
  it('should return success when query executes correctly', async () => {
    // Mock the response to match the expected structure
    jest.mock('../../config/mssqldatabase', () => ({
      executeQuery: jest.fn().mockResolvedValueOnce({
        recordset: [{ ciScorePeople: 3, ciScoreProcess: 3, ciScoreTech: 3 }]
      }),
    }));
  
    const result = await executeQuery('SELECT * FROM users WHERE id = 1');
    expect(result).toEqual([{ ciScorePeople: 3, ciScoreProcess: 3, ciScoreTech: 3 }]); // Correct the expected value
  });
  

  it('should throw an error when query fails', async () => {
    jest.mock('../../config/mssqldatabase', () => ({
      executeQuery: jest.fn().mockRejectedValueOnce(new Error('MSSQL Error')),
    }));
  
    await expect(executeQuery('SELECT * FROM users WHERE id = 1')).rejects.toThrow('MSSQL Error');
  });
  
});


describe('findAllV4 - edge and uncovered paths', () => {
  const redis = require('../../redis');
  const { Constant } = require('../../config');

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should handle empty spResult without crashing', async () => {
    redis.get = jest.fn().mockResolvedValueOnce(null);
    const { executeQuery } = require('../../config/mssqldatabase');
    executeQuery.mockResolvedValueOnce([]); // Empty result

    const controller = require('../../controller/StakeholderGroupTable');
    const result = await controller.findAllV4({ context: mockContext, id: 1, level: 'PROGRAM' });

    expect(result).toEqual([]);
    expect(mockContext.log).not.toHaveBeenCalledWith(expect.stringContaining('Error at Get StakeholderTable'));
  });

  it('should handle null CI values gracefully and call normalizeScores', async () => {
    redis.get = jest.fn().mockResolvedValueOnce(null);

    const nullCI = [
      {
        ciScorePeople: null,
        ciScoreProcess: null,
        ciScoreTech: null,
      },
    ];

    const { executeQuery } = require('../../config/mssqldatabase');
    executeQuery.mockResolvedValueOnce(nullCI);

    const controller = require('../../controller/StakeholderGroupTable');
    const result = await controller.findAllV4({ context: mockContext, id: 1, level: 'PROGRAM' });

    expect(Array.isArray(result)).toBe(true);
    expect(result.length).toBe(1);
    expect(result[0].peopleCategory).toBeNull();
    expect(result[0].processCategory).toBeNull();
    expect(result[0].technolgyCategory).toBeNull();
  });

  it('should cache the final result using redis.set', async () => {
    redis.get = jest.fn().mockResolvedValueOnce(null);
    redis.set = jest.fn();

    const ciData = [
      {
        ciScorePeople: 3.5,
        ciScoreProcess: 2.1,
        ciScoreTech: 0.5,
      },
    ];

    const { executeQuery } = require('../../config/mssqldatabase');
    executeQuery.mockResolvedValueOnce(ciData);

    const controller = require('../../controller/StakeholderGroupTable');
    const result = await controller.findAllV4({ context: mockContext, id: 1, level: 'PROGRAM' });

    expect(redis.set).toHaveBeenCalledTimes(1);
    expect(result[0].peopleCategory).toMatch(/High|Very High/);
    expect(result[0].processCategory).toMatch(/Medium|Low/);
    expect(result[0].technolgyCategory).toMatch(/Very Low|No Impact/);
  });
});



describe('StakeholderGroupTableGet › findAllV4 - edge and uncovered paths', () => {
  beforeEach(() => {

    jest.mock('../../redis', () => ({
      set: jest.fn(),
    }));
    
    jest.mock('../../controller/StakeholderGroupTable', () => {
      const originalModule = jest.requireActual('../../controller/StakeholderGroupTable');
      return {
        ...originalModule,
        normalizeScores: jest.fn((val, min, max) => 'normalized'),
        transformResultItemV4: jest.fn((item) => ({
          ...item,
          transformed: true,
        })),
      };
    });
    jest.clearAllMocks();
  });

  it('should process non-null ciScore values and call normalizeScores & redis.set', async () => {
    // Arrange - setup required input args
    const params = {
      context: { log: jest.fn() },
      id: 'test-id',
      level: 'test-level',
      workstreamIds: ['ws1'],
      stakeholderIds: ['st1'],
      location1Ids: ['loc1'],
      location2Ids: ['loc2'],
      location3Ids: ['loc3'],
      bph1Ids: ['bph1'],
      bph2Ids: ['bph2'],
      bph3Ids: ['bph3'],
      token: 'dummy-token',
    };

    // Setup mock spResult with null and non-null CI values
    executeQuery.mockResolvedValueOnce([
      {
        ciScorePeople: 25,
        ciScoreProcess: 50,
        ciScoreTech: 75,
      },
      {
        ciScorePeople: 15,
        ciScoreProcess: 30,
        ciScoreTech: 60,
      },
      {
        ciScorePeople: null,
        ciScoreProcess: null,
        ciScoreTech: null,
      }
    ]);

    // Act
    const result = await findAllV4(params);

    // Assert
    expect(normalizeScores).toHaveBeenCalledTimes(6); // 2 valid records * 3 categories
    expect(redis.set).toHaveBeenCalledTimes(1);
    expect(redis.set.mock.calls[0][2]).toBe(Constant.TABLE_CACHE_TTL); // TTL check
    expect(result.length).toBe(3);
    expect(result[0].transformed).toBe(true);
  });
});

})


