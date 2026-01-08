const { stakeholder, stakeholderID } = require('../../config/constant');
const sequelize = require('../../config/database')
const {
  getClientdetails,
  getClientdetailsV2,
  getStakeholdergroups,
  getStakeholdergroupsV2,
  getStakeholderPrioritizationV3,
  getStakeholderPrioritizationV4,
  getStakeholderPrioritizationV5,
} = require('../../controller/StakeholderAnalysisController')

const stakeholderInsights = require('@cp/common/src/services/stakeholder-insights')
const stakeholderServices = require('../../services/stakeholder.service')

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

jest.mock("../../services/stakeholder.service", () => ({
  getPrioritizationData: jest.fn(() => {
    return {
      mergedArray : [{
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 1,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616
      },{
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 1,
        name: 'Executive Leadership',
        rawChangeIntensity: 6.333333333333333,
        significance: 0.7619057142857143
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 2,
        name: 'Corporate Leadership',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616
      },{
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616
      },{
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: '0674E6BB-5B8F-437F-89AC-1134EB2A2F1F,DD714C72-3D85-4728-9ABC-CF80DD8D2FA7,E1004A59-F307-4D0F-868C-E6A2F946867C',
          personaGroup: 'p1,p2,p5'
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 4,
        name: 'Shg5',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616
      }],
     personaObj : [{
      peopleAvg: 34,
      personaGroup: 'p2,p4,p1',
      personaIds: '1892C0CD-908C-41E9-9E87-0268A872E2A7,01328B09-6E4A-4912-9B49-4A6F093341CE,AFF2897F-322D-41B0-8DC9-8132F68F33D7',
      processAvg: 5,
      stakeholderGroupName: 'Shg2',
      stakeholderID: '1D931287-2136-4D7A-B759-34ABEC201CDF',
      technologyAvg: 4

     }]
    }
  }),
}));

jest.mock('@cp/common/src/services/stakeholder-insights', () => ({
  getStakeholderAvgScoreAsPerCI: jest.fn(() => {
    return [{ impact: 2 }]
  }),
  getAverageCategoryScore: jest.fn(() => {
    return []
  }),
  getOutputForStakeholderPrioritization: jest.fn(() => {
    return []
  }),
  getPersonaData: jest.fn(() => {
    return [
      {
        peopleAvg: 34,
        technologyAvg: 34,
        processAvg: 23,
      },
    ]
  }),
  getPrioritizationDataForProgramLevel: jest.fn(() => {
    return [
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 1,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 2,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
      },
    ]
  }),
  getStakeholderAvgScoreAsPerCIV3: jest.fn(() => {
    return [
      {
        attentionScore: 0.3863,
        estimateNumberOfEmployees: '5001+',
        id: '7DE281F3-9109-4E5E-9595-6730E0CB343F',
        impact: 3,
        influenceLevel: 2,
        name: 'Financial analysts',
      },
      {
        attentionScore: -0.1996,
        estimateNumberOfEmployees: '[51-100]',
        id: '876678FE-4762-4E25-9BBF-E663F9DD3535',
        impact: 2.78,
        influenceLevel: 2,
        name: 'Network Admin',
      },
    ]
  }),
  getAverageCategoryScoreV2: jest.fn(() => {
    return [
      {
        peopleAvg: 1.67,
        personaGroup: 'IT Team',
        personaIds: '194D02FE-E1E6-4AB2-9942-627A91ADD1A8',
        processAvg: 2,
        stakeholderGroupName: 'QA Officer',
        stakeholderID: '349D7E00-7A1D-4583-AAA3-3F7C5AF90D5D',
        technologyAvg: 2.33,
      },
      {
        peopleAvg: 2.25,
        personaGroup: 'IT Team',
        personaIds: 'B8A10D97-D30D-4261-91B7-E9C3860E151A',
        processAvg: 2.13,
        stakeholderGroupName: 'IT Director',
        stakeholderID: '087EABB5-4B58-4429-873E-466354F9EB38',
        technologyAvg: 1.25,
      },
    ]
  }),
  getOutputForStakeholderPrioritizationV2: jest.fn(() => {
    return [
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 1,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 2,
        name: 'Business Process Teams',
      },
    ]
  }),
  getPersonaDataV2: jest.fn(() => {
    return [
      {
        attentionScore: 0.3931,
        averageCategoryScore: {
          peopleAvg: 1.67,
          technologyAvg: 2.33,
          processAvg: 3,
        },
        estimateNumberOfEmployees: '5001+',
        id: '00108515-9E7B-4252-A2CF-017E0BA3F9E0',
        impact: 2.33,
        influenceLevel: 2,
        name: 'End Users',
        personaAverage: 2.33,
      },
    ]
  }),
  getPersonaDataV3: jest.fn(() => {
    return [
      {
        attentionScore: 0.3931,
        averageCategoryScore: {
          peopleAvg: 1.67,
          technologyAvg: 2.33,
          processAvg: 3,
        },
        estimateNumberOfEmployees: '5001+',
        id: '00108515-9E7B-4252-A2CF-017E0BA3F9E0',
        impact: 2.33,
        influenceLevel: 2,
        name: 'End Users',
        personaAverage: 2.33,
      },
    ]
  }),
  getPrioritizationDataForProgramLevelV2: jest.fn(() => {
    return [
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 1,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 2,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2,
      },
    ]
  }),
  getStakeholderAvgScoreAsPerCIV4: jest.fn(() => {
    return [
      {
        attentionScore: 0.3863,
        estimateNumberOfEmployees: '5001+',
        id: '7DE281F3-9109-4E5E-9595-6730E0CB343F',
        impact: 3,
        influenceLevel: 2,
        name: 'Financial analysts',
      },
      {
        attentionScore: -0.1996,
        estimateNumberOfEmployees: '[51-100]',
        id: '876678FE-4762-4E25-9BBF-E663F9DD3535',
        impact: 2.78,
        influenceLevel: 2,
        name: 'Network Admin',
      },
    ]
  }),
  getPrioritizationDataForProgramLevelV3: jest.fn(() => {
    return [
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 1,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2,
      },
      {
        attentionScore: 0.89,
        averageCategoryScore: {
          peopleAvg: 2.73,
          processAvg: 3.28,
          technologyAvg: 2.26,
          personaIds: null,
          personaGroup: null,
        },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 2,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2,
      },
    ]
  }),
}))

describe('getClientdetails', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario with Program', async () => {
    sequelize.query.mockResolvedValue([
      { clientName: 'ABC', clientUuid: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' },
    ])
    const result = await getClientdetails()
    expect(result[0].clients[0].clientName).toEqual('ABC')
  })

  it('failure scenario query gives 403', async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(getClientdetails()).rejects.toThrow(Error)
  })
})

describe('getClientdetailsV2', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario with Program', async () => {
    sequelize.query.mockResolvedValue([
      { clientName: 'ABC', clientUuid: 'BFB0E522-BDD3-4264-B9B5-0E031D43A31B' },
    ])
    const result = await getClientdetailsV2()
    expect(result[0].clients[0].clientName).toEqual('ABC')
  })

  it('failure scenario query gives 403', async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(getClientdetailsV2()).rejects.toThrow(Error)
  })
})

describe('getStakeholdergroups', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario with Program', async () => {
    sequelize.query.mockResolvedValue([{ name: 'SHG' }])
    const result = await getStakeholdergroups(
      'BFB0E522-BDD3-4264-B9B5-0E031D43A31B'
    )
    expect(result.name).toEqual('SHG')
  })

  it('failure scenario query gives 403', async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(
      getStakeholdergroups('BFB0E522-BDD3-4264-B9B5-0E031D43A31B')
    ).rejects.toThrow(Error)
  })
})

describe('getStakeholdergroupsV2', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario with Program', async () => {
    sequelize.query.mockResolvedValue([{ name: 'SHG' }])
    const result = await getStakeholdergroupsV2(
      'BFB0E522-BDD3-4264-B9B5-0E031D43A31B'
    )
    expect(result.name).toEqual('SHG')
  })

  it('failure scenario query gives 403', async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(
      getStakeholdergroupsV2('BFB0E522-BDD3-4264-B9B5-0E031D43A31B')
    ).rejects.toThrow(Error)
  })
})

describe('getStakeholderPrioritizationV3', () => {
  let context
  const reqObject = {
    workstreams: [],
    stakeholders: [],
    location1: [],
    location2: [],
    location3: [],
    bph1: [],
    bph2: [],
    bph3: [],
    id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
  }

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
    }
    context.roles = ['Organization_Viewer_Access']
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario Program Level - With response', async () => {
    const result = await getStakeholderPrioritizationV3({
      context,
      level: 'PROGRAM',
      ...reqObject,
    })
    expect(result.dataByLevel01[0]).toHaveProperty('attentionScore')
  })

  it('success scenario Project Level - With response', async () => {
    const result = await getStakeholderPrioritizationV3({
      context,
      level: 'PROJECT',
      ...reqObject,
    })
    expect(result.dataByLevel04[0]).toHaveProperty('attentionScore')
  })

  it('success scenario Program Level - No data', async () => {
    jest
      .spyOn(stakeholderInsights, 'getPrioritizationDataForProgramLevel')
      .mockImplementation(() => {
        return []
      })
    const result = await getStakeholderPrioritizationV3({
      context,
      level: 'PROGRAM',
      ...reqObject,
    })
    expect(result).toEqual('No records available!!')
  })

  it('success scenario Project Level - No data', async () => {
    jest
      .spyOn(stakeholderInsights, 'getStakeholderAvgScoreAsPerCIV3')
      .mockImplementation(() => {
        return []
      })
    const result = await getStakeholderPrioritizationV3({
      context,
      level: 'PROJECT',
      ...reqObject,
    })
    expect(result).toEqual('No records available!!')
  })

  it('failure scenario query gives 403', async () => {
    jest
      .spyOn(stakeholderInsights, 'getPrioritizationDataForProgramLevel')
      .mockImplementation(() => {
        throw new Error('Custom error message')
      })
    await expect(
      getStakeholderPrioritizationV3({
        context,
        level: 'PROGRAM',
        ...reqObject,
      })
    ).rejects.toThrow(Error)
  })
})


describe('getStakeholderPrioritizationV4', () => {
  let context
  const filterObj = {
    workstreams: [],
    stakeholders: [],
    location1: [],
    location2: [],
    location3: [],
    bph1: [],
    bph2: [],
    bph3: [],
  }

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
    }
    context.roles = ['Organization_Viewer_Access']
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('prioritization graph success scenario Program Level - With response', async () => {
    const result = await getStakeholderPrioritizationV4({
      context,
      level: 'PROGRAM',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result.dataByLevel01[0]).toHaveProperty('influenceLevel')
  })

  it('prioritization graph success scenario Project Level - With response', async () => {
    const result = await getStakeholderPrioritizationV4({
      context,
      level: 'PROJECT',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result.dataByLevel04[0]).toHaveProperty('influenceLevel')
  })

  it('recommdantion api success scenario Program Level - With response', async () => {
    const result = await getStakeholderPrioritizationV4({
      context,
      level: 'PROGRAM',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'N',
      filterObj,
    })
    expect(result.dataByLevel01[0]).toHaveProperty('attentionScore')
  })

  it('recommdantion api success scenario Project Level - With response', async () => {
    const result = await getStakeholderPrioritizationV4({
      context,
      level: 'PROJECT',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'N',
      filterObj,
    })
    expect(result.dataByLevel04[0]).toHaveProperty('attentionScore')
  })

  it('success scenario Program Level - No data', async () => {
    jest
      .spyOn(stakeholderInsights, 'getPrioritizationDataForProgramLevelV2')
      .mockImplementation(() => {
        return []
      })
    const result = await getStakeholderPrioritizationV4({
      context,
      level: 'PROGRAM',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result).toEqual('No records available!!')
  })

  it('success scenario Project Level - No data', async () => {
    jest
      .spyOn(stakeholderInsights, 'getStakeholderAvgScoreAsPerCIV4')
      .mockImplementation(() => {
        return []
      })
    const result = await getStakeholderPrioritizationV4({
      context,
      level: 'PROJECT',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result).toEqual('No records available!!')
  })

  it('failure scenario query gives 403', async () => {
    jest
      .spyOn(stakeholderInsights, 'getPrioritizationDataForProgramLevelV2')
      .mockImplementation(() => {
        throw new Error('Custom error message')
      })
    await expect(
      getStakeholderPrioritizationV4({
        context,
        level: 'PROGRAM',
        id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
        hasFilter: 'Y',
        filterObj,
      })
    ).rejects.toThrow(Error)
  })
})

describe('getStakeholderPrioritizationV5', () => {
  let context
  const filterObj = {
    workstreams: '',
    stakeholders: '',
    location1: '',
    location2: '',
    location3: '',
    bph1: '',
    bph2: '',
    bph3: '',
    orgUIds: '',
    baUIds: '',
    sbaUIds: ''
  }

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      clientUId: '035b703d-2e7e-4b69-89cc-545382177666',
    }
    context.roles = ['Organization_Viewer_Access']
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('prioritization graph success scenario Program Level - With response', async () => {
    const result = await getStakeholderPrioritizationV5({
      context,
      level: 'PROGRAM',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result.dataByLevel01[0]).toHaveProperty('influenceLevel')
  })

  it('prioritization graph success scenario Project Level - With response', async () => {
    const result = await getStakeholderPrioritizationV5({
      context,
      level: 'PROJECT',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result.dataByLevel04[0]).toHaveProperty('influenceLevel')
    expect(result.dataByLevel03[0]).toHaveProperty('influenceLevel')
  })

  it('recommdantion api success scenario Program Level - With response', async () => {
    const result = await getStakeholderPrioritizationV5({
      context,
      level: 'PROGRAM',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'N',
      filterObj,
    })
    expect(result.dataByLevel01[0]).toHaveProperty('attentionScore')
  })

  it('recommdantion api success scenario Project Level - With response', async () => {
    const result = await getStakeholderPrioritizationV5({
      context,
      level: 'PROJECT',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'N',
      filterObj,
    })
    expect(result.dataByLevel04[0]).toHaveProperty('attentionScore')
  })

  it('success scenario Program Level - No data', async () => {
    jest
      .spyOn(stakeholderServices, 'getPrioritizationData')
      .mockImplementation(() => {
        return []
      })
    const result = await getStakeholderPrioritizationV5({
      context,
      level: 'PROGRAM',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result).toEqual('No records available!!')
  })

  it('success scenario Project Level - No data', async () => {
    jest
      .spyOn(stakeholderServices, 'getPrioritizationData')
      .mockImplementation(() => {
        return []
      })
    const result = await getStakeholderPrioritizationV5({
      context,
      level: 'PROJECT',
      id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
      hasFilter: 'Y',
      filterObj,
    })
    expect(result).toEqual('No records available!!')
  })

  it('failure scenario query gives 403', async () => {
    jest
      .spyOn(stakeholderServices, 'getPrioritizationData')
      .mockImplementation(() => {
        throw new Error('Custom error message')
      })
    await expect(
      getStakeholderPrioritizationV5({
        context,
        level: 'PROGRAM',
        id: '0C27C15C-B8D3-481B-9DCF-32600DCE644E',
        hasFilter: 'Y',
        filterObj,
      })
    ).rejects.toThrow(Error)
  })
})
