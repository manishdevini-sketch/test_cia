const constant = require('../../../src/enum/constant')
const {
  callStoredProcedure,
} = require('../../../src/db-utils/call-stored-procedure')
const {
  getShgRecommendation,
  getShgRecommendationV2,
} = require('../../../src/services/communication-insights')

jest.mock('../../../src/db-utils/call-stored-procedure', () => ({
  callStoredProcedure: jest.fn(),
}))

describe('communication-insights', () => {
  describe('getShgRecommendation', () => {
    const projectId = 'project-id'
    const context = {}
    let sequelize

    beforeEach(() => {
      sequelize = {
        query: jest.fn(),
        QueryTypes: {
          SELECT: 'SELECT',
        },
      }

      callStoredProcedure.mockResolvedValue([
        [
          {
            CommunicationUId: 'Communication-id-1',
            Status: 'Completed',
          },
          {
            CommunicationUId: 'Communication-id-2',
            Status: 'In Progress',
          },
          {
            CommunicationUId: 'Communication-id-3',
            Status: 'In Progress',
          },
        ],
      ])

      sequelize.query.mockResolvedValue([
        {
          ChangeImpactUId: 'ChangeImpact-id-1',
        },
        {
          ChangeImpactUId: 'ChangeImpact-id-2',
        },
        {
          ChangeImpactUId: 'ChangeImpact-id-3',
        },
      ])
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

    test('should call usp_getrecommendateshgfirstcheck SP', async () => {
      callStoredProcedure.mockResolvedValue([[]])

      await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledWith(
        context,
        sequelize,
        'usp_getrecommendateshgfirstcheck',
        {
          ProjectId: projectId,
        }
      )
    })

    test('should call sequelize query to get CommCIMap', async () => {
      sequelize.query.mockResolvedValue([])

      await getShgRecommendation(projectId, sequelize, context)

      expect(sequelize.query).toHaveBeenCalledWith(
        expect.stringContaining('FROM CommCIMap'),
        {
          replacements: {
            communicationUIds: [
              'Communication-id-1',
              'Communication-id-2',
              'Communication-id-3',
            ],
          },
          type: sequelize.QueryTypes.SELECT,
        }
      )
    })

    test('should call usp_getrecommendateshgsecondcheck SP', async () => {
      await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledTimes(2)
      expect(callStoredProcedure).toHaveBeenNthCalledWith(
        2,
        context,
        sequelize,
        'usp_getrecommendateshgsecondcheck',
        {
          ProjectUId: projectId,
          UniqueIds: 'ChangeImpact-id-1,ChangeImpact-id-2,ChangeImpact-id-3',
        }
      )
    })

    test('should call usp_getrecommendateshgthirdcheck SP', async () => {
      callStoredProcedure
        .mockResolvedValueOnce([
          [{ averageCiScore: 1.3, averageCiScore: 3, averageCiScore: 2.6 }],
        ])
        .mockResolvedValueOnce([
          [
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-1',
              Name: 'name-1',
              averageCiScore: 4,
              location: 'location-id-1',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-2',
              Name: 'name-2',
              averageCiScore: 3.5,
              location: 'location-id-2',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-3',
              Name: 'name-3',
              averageCiScore: 3,
              location: 'location-id-3',
            },
          ],
        ])

      await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledTimes(3)
      expect(callStoredProcedure).toHaveBeenNthCalledWith(
        3,
        context,
        sequelize,
        'usp_getrecommendateshgthirdcheck',
        {
          ProjectUId: projectId,
        }
      )
    })

    test('should call usp_getrecommendateshgfourthcheck SP', async () => {
      callStoredProcedure
        .mockResolvedValueOnce([
          [
            {
              CommunicationUId: 'Communication-id-1',
              Status: 'Completed',
            },
            {
              CommunicationUId: 'Communication-id-2',
              Status: 'In Progress',
            },
            {
              CommunicationUId: 'Communication-id-3',
              Status: 'In Progress',
            },
          ],
        ])
        .mockResolvedValueOnce([
          [{ averageCiScore: 1.3, averageCiScore: 3, averageCiScore: 2.6 }],
        ])
        .mockResolvedValueOnce([
          [
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-1',
              Name: 'name-1',
              averageCiScore: 4,
              location: 'location-id-1',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-2',
              Name: 'name-2',
              averageCiScore: 3.5,
              location: 'location-id-2',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-3',
              Name: 'name-3',
              averageCiScore: 3.5,
              location: 'location-id-3',
            },
          ],
        ])

      await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledTimes(4)
      expect(callStoredProcedure).toHaveBeenNthCalledWith(
        4,
        context,
        sequelize,
        'usp_getrecommendateshgfourthcheck',
        {
          ProjectUId: projectId,
          StakeholderUIds: 'level-04-id-2,level-04-id-3',
        }
      )
    })

    test('should not call usp_getrecommendateshgthirdcheck SP', async () => {
      callStoredProcedure
        .mockResolvedValueOnce([
          [{ averageCiScore: 1.3, averageCiScore: 3, averageCiScore: 2.6 }],
        ])
        .mockResolvedValueOnce([[]])

      await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledTimes(2)
      expect(callStoredProcedure).not.toHaveBeenNthCalledWith(
        3,
        context,
        sequelize,
        'usp_getrecommendateshgthirdcheck',
        {
          ProjectUId: projectId,
        }
      )
    })

    test('should return top 3 stakeholders when no ties exist', async () => {
      callStoredProcedure
        .mockResolvedValueOnce([
          [
            {
              CommunicationUId: 'Communication-id-1',
              Status: 'Completed',
            },
            {
              CommunicationUId: 'Communication-id-2',
              Status: 'In Progress',
            },
            {
              CommunicationUId: 'Communication-id-3',
              Status: 'In Progress',
            },
          ],
        ])
        .mockResolvedValueOnce([
          [{ averageCiScore: 1.3, averageCiScore: 3, averageCiScore: 2.6 }],
        ])
        .mockResolvedValueOnce([
          [
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-1',
              Name: 'name-1',
              averageCiScore: 4,
              location: 'location-id-1',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-2',
              Name: 'name-2',
              averageCiScore: 3.5,
              location: 'location-id-2',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-3',
              Name: 'name-3',
              averageCiScore: 3,
              location: 'location-id-3',
            },
          ],
        ])

      const result = await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledTimes(3)
      expect(result).toEqual([
        {
          projectId: projectId,
          stakeholderId: 'level-04-id-1',
          stakeholderGroupName: 'name-1',
          averageCiScore: 4,
          locationUIds: 'location-id-1',
        },
        {
          projectId: projectId,
          stakeholderId: 'level-04-id-2',
          stakeholderGroupName: 'name-2',
          averageCiScore: 3.5,
          locationUIds: 'location-id-2',
        },
        {
          projectId: projectId,
          stakeholderId: 'level-04-id-3',
          stakeholderGroupName: 'name-3',
          averageCiScore: 3,
          locationUIds: 'location-id-3',
        },
      ])
    })

    test('should return top 3 stakeholders with tie-breaker positions', async () => {
      callStoredProcedure
        .mockResolvedValueOnce([
          [
            {
              CommunicationUId: 'Communication-id-1',
              Status: 'Completed',
            },
            {
              CommunicationUId: 'Communication-id-2',
              Status: 'In Progress',
            },
            {
              CommunicationUId: 'Communication-id-3',
              Status: 'In Progress',
            },
          ],
        ])
        .mockResolvedValueOnce([
          [{ averageCiScore: 1.3, averageCiScore: 3, averageCiScore: 2.6 }],
        ])
        .mockResolvedValueOnce([
          [
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-1',
              Name: 'name-1',
              averageCiScore: 4,
              location: 'location-id-1',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-2',
              Name: 'name-2',
              averageCiScore: 3.5,
              location: 'location-id-2',
            },
            {
              ProjectUId: projectId,
              Level04UId: 'level-04-id-3',
              Name: 'name-3',
              averageCiScore: 3.5,
              location: 'location-id-3',
            },
          ],
        ])
        .mockResolvedValueOnce([
          [
            {
              Level04UId: 'level-04-id-3',
            },
            {
              Level04UId: 'level-04-id-2',
            },
          ],
        ])

      const result = await getShgRecommendation(projectId, sequelize, context)

      expect(callStoredProcedure).toHaveBeenCalledTimes(4)
      expect(result).toEqual([
        {
          projectId: projectId,
          stakeholderId: 'level-04-id-1',
          stakeholderGroupName: 'name-1',
          averageCiScore: 4,
          locationUIds: 'location-id-1',
        },
        {
          projectId: projectId,
          stakeholderId: 'level-04-id-3',
          stakeholderGroupName: 'name-3',
          averageCiScore: 3.5,
          locationUIds: 'location-id-3',
        },
        {
          projectId: projectId,
          stakeholderId: 'level-04-id-2',
          stakeholderGroupName: 'name-2',
          averageCiScore: 3.5,
          locationUIds: 'location-id-2',
        },
      ])
    })
  })
})

describe('getShgRecommendationV2', () => {
  let sequelize
  const projectId = 'project-id'
  const context = {}
  const impactAndCommSummary = [
    {
      impactLevel: constant.Impact_Category_Medium,
      completedCommunications: 3,
      totalCommunications: 10,
    },
  ]
  const recommendateStakeholders = [
    {
      projectId: 'sample-project-id',
      level04Id: 'sample-level-04-id-01',
      level04Groups: 'CFO',
      averageCIScore: 9,
      locationIds: 'sample-location-id-1',
    },
    {
      projectId: 'sample-project-id',
      level04Id: 'sample-level-04-id-02',
      level04Groups: 'Operation Director',
      averageCIScore: 4,
      locationIds: 'sample-location-id-2',
    },
    {
      projectId: 'sample-project-id',
      level04Id: 'sample-level-04-id-03',
      level04Groups: 'Accountants',
      averageCIScore: 4,
      locationIds: 'sample-location-id-3;sample-location-id-4',
    },
  ]
  const tieBreakerRankings = [
    {
      Level04UId: 'sample-level-04-id-03',
      TieBreakerScore: 4,
    },
    {
      Level04UId: 'sample-level-04-id-02',
      TieBreakerScore: 3.4,
    },
  ]

  beforeEach(() => {
    sequelize = {
      query: jest.fn(),
      QueryTypes: {
        SELECT: 'SELECT',
      },
    }

    callStoredProcedure
      .mockResolvedValueOnce([impactAndCommSummary])
      .mockResolvedValueOnce([recommendateStakeholders])
      .mockResolvedValueOnce([tieBreakerRankings])
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  test('should call stored procedures', async () => {
    await getShgRecommendationV2(projectId, sequelize, context)

    expect(callStoredProcedure).toHaveBeenCalledWith(
      context,
      sequelize,
      'usp_shg_recommendations_impact_comm_summary',
      {
        ProjectUId: projectId,
      }
    )
    expect(callStoredProcedure).toHaveBeenCalledWith(
      context,
      sequelize,
      'usp_shg_recommendations',
      {
        ProjectUId: projectId,
      }
    )
    expect(callStoredProcedure).toHaveBeenCalledWith(
      context,
      sequelize,
      'usp_shg_recommendations_tie_breakers',
      {
        ProjectUId: projectId,
      }
    )
  })

  test('no record - communcations', async () => {
    callStoredProcedure.mockRestore()
    callStoredProcedure
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([[recommendateStakeholders]])
      .mockResolvedValueOnce([[tieBreakerRankings]])

    const result = await getShgRecommendationV2(projectId, sequelize, context)
    expect(result).toEqual(constant.No_Records)
  })

  test('no record - recommendations', async () => {
    callStoredProcedure.mockRestore()
    callStoredProcedure
      .mockResolvedValueOnce([impactAndCommSummary])
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([tieBreakerRankings])

    const result = await getShgRecommendationV2(projectId, sequelize, context)
    expect(result).toEqual(constant.No_Records)
  })

  test('should return top 3 stakeholders when no ties exist', async () => {
    callStoredProcedure.mockRestore()
    callStoredProcedure
      .mockResolvedValueOnce([impactAndCommSummary])
      .mockResolvedValueOnce([recommendateStakeholders])
      .mockResolvedValueOnce([[]])

    const result = await getShgRecommendationV2(projectId, sequelize, context)
    expect(result).toEqual(recommendateStakeholders)
  })

  test('should return top 3 stakeholders when there is a tie-breaker', async () => {
    const expectedResult = [
      recommendateStakeholders[0],
      recommendateStakeholders[2],
      recommendateStakeholders[1],
    ]
    const result = await getShgRecommendationV2(projectId, sequelize, context)
    expect(result).toEqual(expectedResult)
  })
})

