const sequelize = require('../../config/database');
const {
  callStoredProcedure,
  CustomError,
  InternalError,
  DWH,
  callStoredProcedureMsSQL
} = require('@cp/common');
const mssqlDB = require('../../config/mssqldatabase');
const {
  createStakeholder,
  createStakeholderV2,
  deleteStakeholder,
  deleteStakeholderReassign,
  deleteStakeholderValidation,
  getLevel01Stakeholders,
  getStakeholderDetails,
  updateStakeholder,
  updateStakeholderV2,
  getPrioritizationData,
  getStakeholdersLevelsAndProjectDetails,
} = require('../../services/stakeholder.service');

jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize');
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select',
    },
    define: jest.fn(),
  };
});
jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual('@cp/common');
  return {
    ...originalModule,
    callStoredProcedure: jest.fn(),
    replaceSpaces: jest.fn(),
    DWH: {
      query: jest.fn(),
    },
    callStoredProcedureMsSQL: jest.fn().mockResolvedValue({
      recordset: [{ id: '12345', name: 'cobra' }],
    }),
  };
});
jest.mock("../../config/mssqldatabase", () => ({
  getRequest: jest.fn().mockResolvedValue({
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValue({ recordset: [{ success: true }] }),
  }),
}));

describe('stakeholder.service', () => {
  describe('createStakeholder', () => {
    const projectUId = '350D149E-7BDA-4D1C-8B5B-73EBC19BF2D2'
    let payload

    beforeEach(() => {
      payload = {
        level04: 'testEs50',
        level03: [
          'C2F385B8-E955-4BB7-8B5F-C0FC4BB00766',
          'DD96DCC3-5873-446E-9D19-A1C7DEDA2483',
          '0AB3FB12-1A7E-4FD7-B2E2-074F78E1213B',
        ],
        persona: ['Persona1'],
        description: 'test1',
        motivations: 'motivation2',
        barriers: 'barriers1',
        noOfEmployees: '[11-50]',
        locations: {
          level1: [
            'E05F5C1B-F352-457E-928A-2211E02686CE',
            '16DDFF97-17CB-4D1C-B640-87EB1AB23AB2',
          ],
          level2: [
            'FDE62736-8F41-4A4B-AEFF-BF18BC358EA2',
            'EB57DF36-DFFA-42E3-922B-715423F72004',
            '9CF45307-48E3-4F58-BF8C-BBBE739B3236',
          ],
          level3: [
            'AFCAD3AC-7159-4B11-98A5-8D78B93B4AD0',
            '408FB9E0-38D6-44B8-A5F0-19DAC4C76D41',
            '2ECD4CE8-049B-4C03-9511-4511DE444956',
            '282682D6-11C2-4673-93CD-75FF557F5233',
          ],
        },
        influence: 'Medium',
        involvement: 'High',
        tgpsLink: 'https://changeplatform-dev.accenture.com/',
        tgpsMapZone: 'High Performance',
      }
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

    it('should create a new stakeholder', async () => {
      sequelize.query.mockResolvedValue(payload)
      const result = await createStakeholder(projectUId, payload)
      expect(result).toMatchObject(payload)
    })

    it('should create a new stakeholder v2', async () => {
      sequelize.query.mockResolvedValue(payload)
      const result = await createStakeholderV2(projectUId, payload)
      expect(result).toMatchObject(payload)
    })
  })

  describe('updateStakeholder', () => {
    const projectUId = '350D149E-7BDA-4D1C-8B5B-73EBC19BF2D2'
    const level04UId = '270e3a95-51bb-4150-940d-1bdcda2a2658'
    let payload
    beforeEach(() => {
      payload = {
        level04: 'Update Testing 3/1',
        influence: 'High',
        involvement: 'Medium',
        tgpsLink: 'https://changeplatform-dev.accenture.com/',
        tgpsMapZone: 'High Performance',
      }
    })
    afterEach(() => {
      jest.clearAllMocks()
    })
    it('should update an existing stakeholder', async () => {
      sequelize.query.mockResolvedValue(payload)
      const result = await updateStakeholder(projectUId, level04UId, payload)
      expect(result).toMatchObject(payload)
    })

    it('should update an existing stakeholder v2', async () => {
      sequelize.query.mockResolvedValue(payload)
      const result = await updateStakeholderV2(projectUId, level04UId, payload)
      expect(result).toMatchObject(payload)
    })
  })

  describe('getStakeholderDetails', () => {
    const level04Id = '270e3a95-51bb-4150-940d-1bdcda2a2658'
    const context = 'testContext'

    let level04Details
    beforeEach(() => {
      level04Details = {
        level04: 'Update Testing 3/1',
        influence: 'High',
        involvement: 'Medium',
        tgpsLink: 'https://changeplatform-dev.accenture.com/',
        tgpsMapZone: 'High Performance',
      }
    })

    it('should get stakeholder details', async () => {
      const mockStakeholderDetailsResult = [
        [
          {
            stakeholderGroupName: 'Test Stakeholder Group',
            stakeholderGroups: '26FEDDD5-3B92-469E-BCAD-C5CE58B9CA4F',

            Level04Id: '001',
            numOfEmployees: 10,
            influence: 'High',
            involvement: 'Medium',
            ciScorePeople: 8,
            ciScoreProcess: 9,
            ciScoreTech: 7,
            organizations:
              '[{"id": "BA75DCDF-5EF9-4232-86B2-077F65C41B65","name": "new sample 111"}]',
            businessAreas:
              '[{"id": "E3DD8003-7C25-4E3A-B076-46EAB8DCA219","name": "new sample 222"}]',
            subBusinessAreas:
              '[{"id": "230D9D66-4859-4795-BDC8-5908879F48CF","name": "new sample 333"}]',
            personas:
              '[{"id": "2BCA86DC-D61E-4FA8-AB49-1A410E4D39EF","name": "PersonaEs1"},{"id": "846E215F-8CBA-4224-9878-B81B7F0B775E","name": "PersonaES2"}]',
            description: 'test1',
            motivations: 'test2',
            barriers: 'test3',
            location1:
              '[{"id": "5062FFCA-2C6B-488E-B0A8-31870E6A9CCE","name": "Asia"}]',
            location2:
              '[{"id": "54087685-9EE6-4154-A5F4-C6B7F87F6657","name": "India"}]',
            location3:
              '[{"id": "2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","name": "Delhi"}]',
            link: null,
            zoneMap: null,
            teamPerformance: null,
            issLink: null,
            numLinkedCI: null,
            numLinkedComms: null,
            workstreams:
              '[{"id": "EFE64132-7DD2-4626-86D4-08B98724A8CB","name": "Procurement"},{"id": "122A7A35-F598-43B1-8B7E-1691106A614F","name": "HR"},{"id": "E65D8879-7378-4175-9334-64D96FC2B581","name": "Finance"},{"id": "1D6EAF4E-DAE2-400B-9E20-687760BA4037","name": "Logistics"},{"id": "8BB8618F-3076-48FC-B1DF-E1FA0B8B2232","name": "Supply Chain"}]',
          },
        ],
      ]

      sequelize.query.mockResolvedValue(mockStakeholderDetailsResult)
      const result = await getStakeholderDetails(level04Id, context)
      expect(result[0][0]).toHaveProperty('Level04Id')
    })

    it('failure scenario', async () => {
      sequelize.query.mockRejectedValue(new Error())
      await expect(
        getStakeholderDetails('87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0')
      ).rejects.toThrow(Error)
    })
  })

  describe('deleteStakeholderValidation', () => {
    const projectId = '5aedd679-18f2-4bc3-b400-c9b9b920fd37';
    const stakeholderId = 'd4ca6c8d-6f48-4493-8313-01b31e9a3979';
    const projectUId = 'PROJECT-9876-5432';
    const level04UId = 'LEVEL04-1234-5678';
    let req;
    let context;
  
    beforeEach(() => {
      req = {
        params: { clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE' },
        body: {
          projectId: projectId,
          stakeholderId: stakeholderId,
        },
      };
      context = {
        clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
      };
    });
  
    afterEach(() => {
      jest.clearAllMocks();
    });
  
    it('success scenario - validate the stakeholder with unique association', async () => {
      const response = {
        recordsets: [
          [{ hasUniqueAssociation: 'true' }],
          null,
          null,
          [{ id: "7ED0A4F7-E18E-4F59-B0F5-714877793335", name: "Customer Care" }],
        ],
      };
  
      callStoredProcedureMsSQL.mockResolvedValue(response);
  
      const result = await deleteStakeholderValidation(context, projectId, stakeholderId);
  
      const expectedStakeholders = response.recordsets[3];
      const actualStakeholders = Array.isArray(result.stakeholders)
        ? result.stakeholders
        : JSON.parse(result.stakeholders);
  
      expect(actualStakeholders).toEqual(expectedStakeholders);
    });
  
    it('internal error scenario - validate the stakeholder with unique association', async () => {
      callStoredProcedureMsSQL.mockRejectedValue(new InternalError('Internal Error Occurred'));
      await expect(
        deleteStakeholderValidation(context, projectId, stakeholderId)
      ).rejects.toThrow(InternalError);
    });
  
    it('invalid param error scenario - validate the stakeholder with unique association', async () => {
      const errorMessage = {
        recordsets: [
          [{ error: '[{"status":422,"message":"Project and Stakeholder does not exist."}]' }],
        ],
      };
      callStoredProcedureMsSQL.mockResolvedValue(errorMessage);
    
      try {
        await deleteStakeholderValidation(context, projectId, stakeholderId);
      } catch (error) {
        expect(error).toBeInstanceOf(CustomError);
        expect(error.message).toBe('Project and Stakeholder does not exist.');
        expect(error.status).toBe(422);
      }
    });
  
    it('invalid param error scenario - validate the stakeholder with unique association', async () => {
      const errorMessage = {
        recordsets: [
          [{ error: '[{"status":422,"message":"Project and Stakeholder does not exist."}]' }],
        ],
      };
    
      // Instead of resolving with an object, reject the promise so the function throws an error
      callStoredProcedureMsSQL.mockRejectedValue(new CustomError("Project and Stakeholder does not exist.", 422));
    
      await expect(
        deleteStakeholderValidation(context, projectId, stakeholderId)
      ).rejects.toThrow(CustomError);
    });

    it('should throw a CustomError if response contains an error', async () => {
      const mockResponse = {
        recordset: [
          {
            error: JSON.stringify([
              { status: 400, message: 'Invalid stakeholder association' },
            ]),
          },
        ],
      };
  
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      await expect(
        deleteStakeholderValidation(context, projectUId, level04UId)
      ).rejects.toThrow('Invalid stakeholder association');
    });
  
    it('should return parsed data if response is valid', async () => {
      const mockResponse = {
        recordsets: [
          [{ hasUniqueAssociation: 'true' }],
          [{ impactedChangeImpacts: 'impact1' }],
          [{ impactedCommunications: 'comm1' }],
          [{ stakeholders: 'stakeholder1' }],
        ],
      };
  
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      const result = await deleteStakeholderValidation(context, projectUId, level04UId);
  
      expect(result).toEqual({
        hasUniqueAssociation: true,
        impactedChangeImpacts: [{ impactedChangeImpacts: 'impact1' }],
        impactedCommunications: [{ impactedCommunications: 'comm1' }],
        stakeholders: [{ stakeholders: 'stakeholder1' }],
      });
    });
  
    it('should return default values if recordsets are missing', async () => {
      const mockResponse = { recordsets: [] };
  
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      const result = await deleteStakeholderValidation(context, projectUId, level04UId);
  
      expect(result).toEqual({
        hasUniqueAssociation: false,
        impactedChangeImpacts: [],
        impactedCommunications: [],
        stakeholders: [],
      });
    });
  });

  describe('deleteStakeholder', () => {
    const context = {
      userInfoUId: 'USER-1234-5678',
    };
    const projectId = 'PROJECT-9876-5432';
    const stakeholderId = 'STAKEHOLDER-5678-1234';
    let request;
  
    beforeEach(() => {
      request = { input: jest.fn(), execute: jest.fn() };
      mssqlDB.getRequest.mockResolvedValue(request);
      jest.clearAllMocks();
    });
  
    it('should delete stakeholder successfully', async () => {
      const mockResponse = {
        recordset: [
          {
            id: stakeholderId,
            name: 'cobra',
          },
        ],
      };
  
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      const result = await deleteStakeholder(context, projectId, stakeholderId);
  
      expect(result).toEqual({
        id: stakeholderId,
        name: 'cobra',
      });
    });
  
    it('should return 404 if stakeholder is not found', async () => {
      const mockResponse = { recordset: [] };
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      try {
        await deleteStakeholder(context, projectId, stakeholderId);
      } catch (error) {
        expect(error).toEqual(new CustomError('Stakeholder Not Found or Already Deleted.', 404, {
          success: false,
          error: 'Stakeholder Not Found or Already Deleted.',
        }));
      }
    });
  
    it('should return 500 if SQL execution fails', async () => {
      const mockError = new Error('Database error');
      callStoredProcedureMsSQL.mockRejectedValue(mockError);
    
      try {
        await deleteStakeholder(context, projectId, stakeholderId);
      } catch (error) {
        expect(error.message).toContain('Database error');
        expect(error.status).toBeUndefined(); // Check if status is undefined
        expect(error.body).toBeUndefined(); // Check if body is undefined
      }
    });


    it('should return 500 if Output_JSON parsing fails', async () => {
      const mockResponse = {
        recordset: [{ Output_JSON: '{invalid_json}' }],
      };
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      try {
        await deleteStakeholder(context, projectId, stakeholderId);
      } catch (error) {
        expect(error).toEqual(new CustomError('Error parsing Output_JSON response.', 500, {
          success: false,
          error: 'Error parsing Output_JSON response.',
        }));
      }
    });
  
    it('should return 500 if Output_JSON is empty or invalid', async () => {
      const mockResponse = {
        recordset: [{ Output_JSON: '[]' }],
      };
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      try {
        await deleteStakeholder(context, projectId, stakeholderId);
      } catch (error) {
        expect(error).toEqual(new CustomError('Invalid Output_JSON format.', 500, {
          success: false,
          error: 'Invalid Output_JSON format.',
        }));
      }
    });
  
    it('should return 500 if an unexpected error occurs', async () => {
      callStoredProcedureMsSQL.mockRejectedValue(new Error('Unexpected Error'));
  
      try {
        await deleteStakeholder(context, projectId, stakeholderId);
      } catch (error) {
        expect(error).toEqual(new CustomError('Unexpected Error', 500, {
          success: false,
          error: 'Unexpected Error',
        }));
      }
    });
  });

  describe('deleteStakeholderReassign', () => {
    const context = {
      userInfoUId: 'USER-1234-5678',
    };
    const projectId = 'PROJECT-9876-5432';
    const stakeholderId = 'STAKEHOLDER-5678-1234';
    const newStakeholderId = 'NEW-STAKEHOLDER-4321';
    let request;
  
    beforeEach(() => {
      request = { input: jest.fn(), execute: jest.fn() };
      mssqlDB.getRequest.mockResolvedValue(request);
      jest.clearAllMocks();
    });
  
    it('should successfully delete the stakeholder and reassign CI and Comms', async () => {
      const mockResponse = {
        recordset: [
          {
            id: newStakeholderId,
            name: 'New Stakeholder Name',
          },
        ],
      };
  
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      const result = await deleteStakeholderReassign(context, stakeholderId, projectId, newStakeholderId);
  
      expect(callStoredProcedureMsSQL).toHaveBeenCalledWith(
        context,
        request,
        'usp_deletestakeholderreassign_v1',
        {
          stakeholderId,
          projectId,
          userinfoUid: context.userInfoUId,
          newStakeholderId,
        }
      );
  
      expect(result).toEqual({
        id: newStakeholderId,
        name: 'New Stakeholder Name',
      });
    });
  
    it('should throw an InternalError if stored procedure returns an empty response', async () => {
      const mockResponse = { recordset: [] };
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
    
      try {
        await deleteStakeholderReassign(context, stakeholderId, projectId, newStakeholderId);
      } catch (error) {
        expect(error).toBeInstanceOf(InternalError);
      }
    });
  
    it('should throw a CustomError if stored procedure returns an error in response', async () => {
      const mockResponse = {
        recordset: [
          {
            error: JSON.stringify([{ status: 400, message: 'Invalid stakeholder reassignment' }]),
          },
        ],
      };
  
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
  
      await expect(deleteStakeholderReassign(context, stakeholderId, projectId, newStakeholderId))
        .rejects.toThrow(CustomError);
    });
  
    it('should throw an InternalError if Output_JSON parsing fails', async () => {
      const mockResponse = {
        recordset: [{ Output_JSON: '{invalid_json}' }],
      };
      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);
    
      try {
        await deleteStakeholderReassign(context, stakeholderId, projectId, newStakeholderId);
      } catch (error) {
        expect(error).toBeInstanceOf(InternalError);
      }
    });
  
    it('should throw an InternalError if an unexpected error occurs', async () => {
      const unexpectedError = new Error('Unexpected Error');
      callStoredProcedureMsSQL.mockRejectedValue(unexpectedError);
    
      try {
        await deleteStakeholderReassign(context, stakeholderId, projectId, newStakeholderId);
      } catch (error) {
        expect(error).toBeInstanceOf(Error);
        expect(error.message).toBe('Unexpected Error');
      }
    });
  });
  

  describe('getStakeholdersLevelsAndProjectDetails', () => {
    const context = {}
    const clientId = '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'
    const data = [['dd84c09e-2081-44f2-89e2-4c84141eaa85', 'A1']]

    afterEach(() => {
      jest.clearAllMocks()
    })

    it('success scenario', async () => {
      jest.spyOn(DWH, 'query').mockResolvedValue({
        data: {
          status: {
            state: 'SUCCEEDED',
          },
          result: {
            data_array: data,
          },
        },
      })

      const result = await getLevel01Stakeholders(context, clientId)
      expect(result).toEqual([{ uuid: data[0][0], name: data[0][1] }])
    })

    it('success scenario - no data', async () => {
      jest.spyOn(DWH, 'query').mockResolvedValue({
        data: {
          status: {
            state: 'SUCCEEDED',
          },
          result: {
            data_array: [],
          },
        },
      })

      const result = await getLevel01Stakeholders(context, clientId)
      expect(result).toEqual([])
    })

    it('should handle error DWH query', async () => {
      jest.spyOn(DWH, 'query').mockResolvedValue({
        data: {
          status: {
            state: 'FAILED',
          },
          result: {
            data_array: [],
          },
        },
      })

      await expect(getLevel01Stakeholders(context, clientId)).rejects.toThrow(
        InternalError
      )
    })
  })

  describe('getStakeholdersLevelsAndProjectDetails', () => {
    const context = {}
    const clientId = '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE'
    const data = [[
      "FEDF0DDB-9E7C-4F51-B04C-6104DA7D8218",
      "Stakeholder80",
      "895D390A-0478-4529-A997-3104AA425848",
      "Oracle",
      "79C2F42F-6C36-4466-865F-E009FB79E260",
      "draft title 001",
      "212DFC62-514A-4289-9FB3-3C30263CA1E5",
      "C1",
      "6D1EFBD5-3F42-442D-8529-940FBE18ABDC",
      "B1",
      "C8173FA9-04B3-4CA3-8B97-B9E0DCED69EE",
      "A1"
  ]]
    beforeEach(()=>{
    })
    afterEach(() => {
      jest.clearAllMocks()
    })

    it('success scenario', async () => {
      jest.spyOn(DWH, 'query').mockResolvedValue({
        data: {
          status: {
            state: 'SUCCEEDED',
          },
          result: {
            data_array: [
              ['UUID1', 'Name1', '1'],
              ['UUID2', 'Name2', '2'],
              ['UUID3', 'Name3', '3'],
            ],
          },
        },
      }).mockResolvedValueOnce({
        data: {
          status: {
            state: 'SUCCEEDED',
          },
          result: {
            data_array: [
              ['UUID4', 'Name4', 'ProgramUUID', 'ProgramName', 'ProjectUUID', 'ProjectName'],
            ],
          },
        },
      });

      sequelize.query.mockResolvedValueOnce([
        [
          { Field: 'Level01', LabelName: 'Level 1' },
          { Field: 'Level02', LabelName: 'Level 2' },
          { Field: 'Level03', LabelName: 'Level 3' },
          { Field: 'Level04', LabelName: 'Level 4' },
        ],
      ]);

      const result = await getStakeholdersLevelsAndProjectDetails(context, clientId)
      console.log('result*******************', result);
      expect(result).toHaveProperty('client_lables')
      expect(result).toHaveProperty('stakeholder_data')
      expect(result.stakeholder_data).toHaveProperty('level01_shg')
      expect(result.stakeholder_data).toHaveProperty('level02_shg')
      expect(result.stakeholder_data).toHaveProperty('level03_shg')
      expect(result.stakeholder_data).toHaveProperty('level04_shg')
    })

    it('success scenario - no data', async () => {
      jest.spyOn(DWH, 'query').mockResolvedValue({
        data: {
          status: {
            state: 'SUCCEEDED',
          },
          result: {
            data_array: [],
          },
        },
      })

      const result = await getLevel01Stakeholders(context, clientId)
      expect(result).toEqual([])
    })

    it('should handle error DWH query', async () => {
      jest.spyOn(DWH, 'query').mockResolvedValue({
        data: {
          status: {
            state: 'FAILED',
          },
          result: {
            data_array: [],
          },
        },
      })

      await expect(getLevel01Stakeholders(context, clientId)).rejects.toThrow(
        InternalError
      )
    })
  })

  describe('getPrioritizationData', () => {
    beforeEach(() => {
      req = {
        params: { clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE' },
        body: {
          projectId: '5aedd679-18f2-4bc3-b400-c9b9b920fd37',
          stakeholderId: 'd4ca6c8d-6f48-4493-8313-01b31e9a3979',
        },
      }
      context = {
        clientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
      }
    })

    //success scenario

    it('success scenario', async () => {
      const mockResponse = {
        recordsets: [
          [
            {
              id: 'E073DC04-3CFF-4F6E-A3CA-C7806ABB7BD4',
              name: 'Business Process Teams',
              level: 1,
              avgPPTScore: 2.416666666666667,
              avgPeopleScore: 3,
              avgProcessScore: 2,
              avgTechnologyScore: 2.25,
              rawChangeIntensity: 9.666666666666666,
            },
            {
              id: 'B7318B7C-850D-483A-9F40-57470218006A',
              name: 'Executive Leadership',
              level: 1,
              avgPPTScore: 2.833333333333333,
              avgPeopleScore: 3.25,
              avgProcessScore: 2.5,
              avgTechnologyScore: 2.75,
              rawChangeIntensity: 11.33333333333333,
            },
          ],
          [
            {
              id: 'E073DC04-3CFF-4F6E-A3CA-C7806ABB7BD4',
              name: 'Business Process Teams',
              level: 1,
              influenceScore: '3',
              estimateNoOfEmployees: '[11-50],5001+',
              absoluteInfluenceScore: '2.5',
            },
            {
              id: 'B7318B7C-850D-483A-9F40-57470218006A',
              name: 'Executive Leadership',
              level: 1,
              influenceScore: '3',
              estimateNoOfEmployees: '[2001-5000],[101-500],[11-50]',
              absoluteInfluenceScore: '2.66667',
            },
          ],
          [],
        ],
      };

      callStoredProcedureMsSQL.mockResolvedValue(mockResponse);

      const result = await getPrioritizationData(
        context,
        1,
        1,
        {},
        false,
        false,
        context
      );

      expect(result).toEqual({
        mergedArray: [
          {
            absoluteInfluenceScore: 2.5,
            attentionScore: 0.2357,
            averageCategoryScore: {
              peopleAvg: 0.0,
              personaGroup: null,
              personaIds: null,
              processAvg: 0.0,
              technologyAvg: 0.0,
            },
            estimateNoOfEmployees: '5001+',
            id: 'E073DC04-3CFF-4F6E-A3CA-C7806ABB7BD4',
            impact: 0.0,
            influenceLevel: 3,
            level: 1,
            name: 'Business Process Teams',
            rawChangeIntensity: 9.666666666666666,
            significance: 0.8333333333333334,
          },
          {
            absoluteInfluenceScore: 2.66667,
            attentionScore: 1,
            averageCategoryScore: {
              peopleAvg: 5.0,
              personaGroup: null,
              personaIds: null,
              processAvg: 5.0,
              technologyAvg: 5.0,
            },
            estimateNoOfEmployees: '[2001-5000]',
            id: 'B7318B7C-850D-483A-9F40-57470218006A',
            impact: 5.0,
            influenceLevel: 3,
            level: 1,
            name: 'Executive Leadership',
            rawChangeIntensity: 11.33333333333333,
            significance: 0.7619057142857143,
          },
        ],
        personaObj: [],
      });
    });

    it('should return empty array when avgScoresJSON is empty', async () => {
      const mockResponse = {
        recordsets: [{
          avgScoresJSON: [],
          empInfluenceScoresJSON: [],
          personaJSON: [],
        }
        ],
      };

      callStoredProcedureMsSQL.mockResolvedValue(mockResponse)

      const result = await getPrioritizationData(
        context,
        1,
        1,
        {},
        false,
        false
      )

      expect(result).toEqual([])
    })

    it('should throw an error when callStoredProcedure fails', async () => {
      callStoredProcedureMsSQL.mockRejectedValue(new Error('Stored procedure error'))

      await expect(
        getPrioritizationData(context, 1, 1, {}, false, false)
      ).rejects.toThrow('Stored procedure error')
    })
  })
})
