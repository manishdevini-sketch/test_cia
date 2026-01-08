const sequelize = require('../../config/database')
const {
  getProgramProjectInsightsV2,
  getProgramProjectInsightsV3,
  getProgramProjectInsightsV4,
} = require('../../controller/ProgramProjectInsightController')

const { getCompletedCommunication } = require('../../services/insights');
const { getUpcomingCommunication } = require('../../services/insights');
const { getDelayedCommunication } = require('../../services/insights');
const { getNeedAttentionStakeholderForProject } = require('../../services/insights');
const { getNeedAttentionStakeholderForProgram } = require('../../services/insights');
const { getHighestChangeImpactCurrentMonthV2,
  getMostImpactedStakeholderGroupV2,
  getImpactedStakeholderV2 } = require('../../services/insights')

jest.mock('../../services/insights', () => ({
  getHighestChangeImpactCurrentMonthV2: jest.fn(),
  getMostImpactedStakeholderGroupV2: jest.fn(),
  getMostImpactedStakeholderGroupV3: jest.fn(),
  getImpactedStakeholderV2: jest.fn(),
  getMostImpactedCategoryCurrentMonthV2: jest.fn(),
  getTotalNoOfStakeholderGroupsV2: jest.fn(),
  getFatigueCommunicationV2: jest.fn(),
  getpriorityEngagementCommunicationV2: jest.fn(),
  getMostDelayedCommunicationV2: jest.fn(),
  getTotalNoOfLevel03: jest.fn(),
  getFatigueCommunicationV3: jest.fn(),
  getImpactedStakeholderV3: jest.fn(),
  getPrioritizationData: jest.fn(() => {
    return {
      mergedArray: [
        {
          id: 'C8173FA9-04B3-4CA3-8B97-B9E0DCED69EE',
          name: 'A1',
          level: 4,
          rawChangeIntensity: 40.33333333333333,
          estimateNoOfEmployees: '5001+',
          absoluteInfluenceScore: 3,
          impact: 1.55,
          influenceLevel: 3,
          averageCategoryScore: {
            peopleAvg: 1.54,
            processAvg: 1.31,
            technologyAvg: 1.81,
            personaIds: null,
            personaGroup: null,
          },
          significance: 1,
          attentionScore: 0.6198,
        },
        {
          id: 'W8173FA9-04B3-4CA3-8B97-B9E0DCED6345',
          name: 'B2',
          level: 4,
          rawChangeIntensity: 50.33333333333333,
          estimateNoOfEmployees: '5001+',
          absoluteInfluenceScore: 3,
          impact: 1.55,
          influenceLevel: 3,
          averageCategoryScore: {
            peopleAvg: 2.54,
            processAvg: 3.31,
            technologyAvg: 4.81,
            personaIds: null,
            personaGroup: null,
          },
          significance: 1,
          attentionScore: 3,
        },
      ],
      personaObj: [
        {
          stakeholderID: 'W2076230-C6C3-41D7-BEF9-004753398751',
          stakeholderGroupName: 'Test 291124 4',
          personaGroup: 'Amiel',
          personaIds: '8A506154-FB06-4FFF-AB1F-71AC4F626E42',
          peopleAvg: 1,
          technologyAvg: 1,
          processAvg: 1,
        },
        {
          stakeholderID: 'R2076230-C6C3-41D7-BEF9-004753398751',
          stakeholderGroupName: 'Test 291124 4',
          personaGroup: 'Amiel',
          personaIds: '8A506154-FB06-4FFF-AB1F-71AC4F626E42',
          peopleAvg: 1,
          technologyAvg: 1,
          processAvg: 1,
        },
      ],
    };
  }),
  completedCommunicationLogic: jest.fn(),
  getCompletedCommunication: jest.fn(),
  getUpcomingCommunication: jest.fn(),
  getDelayedCommunication: jest.fn(),
  getNeedAttentionStakeholderForProject: jest.fn(),
  getNeedAttentionStakeholderForProgram: jest.fn(),
  handleChangeImpactV3: jest.fn(),
  getMostImpactedStakeholderGroupV3: jest.fn(),
  getHighestChangeImpactCurrentMonthV3: jest.fn(),
  getMostImpactedCategoryCurrentMonthV2: jest.fn(),

}));

const {
  callStoredProcedure,
  stringify,
} = require('@cp/common')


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

jest.mock('../../config/mssqldatabase.js', () => {
  return {
    getRequest: jest.fn(),
    executeQuery: jest.fn(),
  };
});



jest.mock('@cp/common', () => {
  return {
    logger: jest.fn(),
    webjobAppInsightLogger: {
      defaultClient: jest.fn(),
      trackTrace: jest.fn(),
    },
    stringify: jest.fn(),
    callStoredProcedure: jest.fn(),
    mostImpactedStakeholderGroup: jest.fn(),
    highestChangeImpactCurrentMonth: jest.fn(),
    impactedStakeholder: jest.fn(),
    mostImpactedCategoryCurrentMonth: jest.fn(),
    totalNoOfStakeholderGroups: jest.fn(),
    getFatigueCommunication: jest.fn(),
    getMostDelayedCommunication: jest.fn(),
    getpriorityEngagementCommunication: jest.fn(),
    mostImpactedStakeholderGroupV2: jest.fn(),
    highestChangeImpactCurrentMonthV2: jest.fn(),
    mostImpactedCategoryCurrentMonthV2: jest.fn(),
    impactedStakeholderV2: jest.fn(),
    getFatigueCommunicationV2: jest.fn(),
    getMostDelayedCommunicationV2: jest.fn(),
    getpriorityEngagementCommunicationV2: jest.fn(),
    getImpactedStakeholderDataV3: jest.fn(),
    getPrioritizationDataForProgramLevelV2: jest.fn(() => {
      return [{
        attentionScore: 0.89,
        averageCategoryScore: { peopleAvg: 2.73, processAvg: 3.28, technologyAvg: 2.26, personaIds: null, personaGroup: null },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2
      }, {
        attentionScore: 0.89,
        averageCategoryScore: { peopleAvg: 2.73, processAvg: 3.28, technologyAvg: 2.26, personaIds: null, personaGroup: null },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2
      }, {
        attentionScore: 0.89,
        averageCategoryScore: { peopleAvg: 2.73, processAvg: 3.28, technologyAvg: 2.26, personaIds: null, personaGroup: null },
        estimateNoOfEmployees: '[501-2000]',
        id: '2AE46C54-B9E0-494C-BB99-28585F8B9426',
        impact: 2.67,
        influenceLevel: 2,
        level: 3,
        name: 'Business Process Teams',
        rawChangeIntensity: 90.66666666666664,
        significance: 0.47619047619047616,
        absoluteInfluenceScore: 2
      }]
    }),
    completedCommunicationLogic: jest.fn(),
  }
})

const mockContext = {
  roles: ['SuperAdmin_Access'],
  userInfoUId: 'myUserId',
}

describe('ProgramProjectInsightController', () => {
  afterEach(() => {
    jest.clearAllMocks()
  })

  //v2 programproject insight
  //Project
  it('success scenario with Project - Project level v2', async () => {
    getMostImpactedStakeholderGroupV2.mockResolvedValue([
      {
        project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
        change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
        stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
        stakeholder_group_name: "test_level004001",
        people: 4,
        technology: 3,
        process: 4,
        perception_of_change: "Neutral",
      },

    ])

    getHighestChangeImpactCurrentMonthV2.mockResolvedValue([]);
    getImpactedStakeholderV2.mockResolvedValue([]);

    const result = await getProgramProjectInsightsV2(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'project',
      mockContext
    )

    expect(result).toHaveProperty('highestCICurrMonth')
  })


  it('success scenario with communication - program(single array) v2', async () => {

    sequelize.query
      .mockResolvedValue([
        {
          project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
          change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
          stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
          stakeholder_group_name: "test_level004001",
          people: 4,
          technology: 3,
          process: 4,
          perception_of_change: "Neutral",
        },

      ])
      .mockResolvedValueOnce([
        {
          ciJSON: "[{\"change_impact_id\":\"5D8FF9CC-6301-4086-91F8-1B06C2AF477D\",\"title\":\"Taxation Platform Budgeting Program\",\"risk_avg_prod\":8.000000000000000e+000},      {\"change_impact_id\":\"F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6\",\"title\":\"Taxation\",\"risk_avg_prod\":4.000000000000000e+000}]"
        },
        {
          impactedShgJSON: "[{\"changeimpactid\":\"BF6EA553-6E41-409C-B11F-095486134AFD\",\"stakeholder_ids\":\"ECC1E84B-470E-49E8-BDEA-8A838137860F\",\"stakeholders_impacted\":\"501-2000\"},{\"changeimpactid\":\"0A493AAB-6177-4EAD-8F35-1ADE42728935\",\"stakeholder_ids\":\"B0B5E460-E98C-45E9-8EE2-E1592C4F66B4\",\"stakeholders_impacted\":\"2001-5000\"}]"
        }
      ])
      .mockResolvedValueOnce([
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 2,
          Process: 5,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "C8E35370-E70A-44C7-82B4-2C0B03BAC8BC",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 4,
          Process: 2,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "7BC0638D-D541-43EB-8CC2-3C4BC4E626B1",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
      ]);
    const result = await getProgramProjectInsightsV2(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'communication',
      mockContext
    )
    expect(result.fatigueCommunicationV2).toEqual(undefined)
  })

  it('success scenario with change_impact - 1 Impact v2', async () => {

    sequelize.query
      .mockResolvedValue([
        {
          project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
          change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
          stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
          stakeholder_group_name: "test_level004001",
          people: 4,
          technology: 3,
          process: 4,
          perception_of_change: "Neutral",
        },

      ])
      .mockResolvedValueOnce([
        {
          ciJSON: "[{\"change_impact_id\":\"5D8FF9CC-6301-4086-91F8-1B06C2AF477D\",\"title\":\"Taxation Platform Budgeting Program\",\"risk_avg_prod\":8.000000000000000e+000},      {\"change_impact_id\":\"F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6\",\"title\":\"Taxation\",\"risk_avg_prod\":4.000000000000000e+000}]"
        },
        {
          impactedShgJSON: "[{\"changeimpactid\":\"BF6EA553-6E41-409C-B11F-095486134AFD\",\"stakeholder_ids\":\"ECC1E84B-470E-49E8-BDEA-8A838137860F\",\"stakeholders_impacted\":\"501-2000\"},{\"changeimpactid\":\"0A493AAB-6177-4EAD-8F35-1ADE42728935\",\"stakeholder_ids\":\"B0B5E460-E98C-45E9-8EE2-E1592C4F66B4\",\"stakeholders_impacted\":\"2001-5000\"}]"
        }
      ])
      .mockResolvedValueOnce([
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 2,
          Process: 5,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "C8E35370-E70A-44C7-82B4-2C0B03BAC8BC",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 4,
          Process: 2,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "7BC0638D-D541-43EB-8CC2-3C4BC4E626B1",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
      ]);

    const result = await getProgramProjectInsightsV2(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'change_impact',
      mockContext
    )
    expect(result).toHaveProperty('highestCICurrMonth')
  })

  //v3 programproject insight

  //Project
  it('success scenario with Project - Project level v2', async () => {
    sequelize.query
      .mockResolvedValue([
        {
          project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
          change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
          stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
          stakeholder_group_name: "test_level004001",
          people: 4,
          technology: 3,
          process: 4,
          perception_of_change: "Neutral",
        },

      ])
      .mockResolvedValueOnce([
        {
          ciJSON: "[{\"change_impact_id\":\"5D8FF9CC-6301-4086-91F8-1B06C2AF477D\",\"title\":\"Taxation Platform Budgeting Program\",\"risk_avg_prod\":8.000000000000000e+000},      {\"change_impact_id\":\"F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6\",\"title\":\"Taxation\",\"risk_avg_prod\":4.000000000000000e+000}]"
        },
        {
          impactedShgJSON: "[{\"changeimpactid\":\"BF6EA553-6E41-409C-B11F-095486134AFD\",\"stakeholder_ids\":\"ECC1E84B-470E-49E8-BDEA-8A838137860F\",\"stakeholders_impacted\":\"501-2000\"},{\"changeimpactid\":\"0A493AAB-6177-4EAD-8F35-1ADE42728935\",\"stakeholder_ids\":\"B0B5E460-E98C-45E9-8EE2-E1592C4F66B4\",\"stakeholders_impacted\":\"2001-5000\"}]"
        }
      ])
      .mockResolvedValueOnce([
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 2,
          Process: 5,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "C8E35370-E70A-44C7-82B4-2C0B03BAC8BC",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 4,
          Process: 2,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "7BC0638D-D541-43EB-8CC2-3C4BC4E626B1",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
      ]);

    const result = await getProgramProjectInsightsV3(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'project',
      mockContext
    )

    expect(result).toHaveProperty('highestCICurrMonth')
  })

  it('success scenario with communication - null set v2', async () => {
    sequelize.query
      .mockResolvedValue([
        {
          project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
          change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
          stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
          stakeholder_group_name: "test_level004001",
          people: 4,
          technology: 3,
          process: 4,
          perception_of_change: "Neutral",
        },

      ])
      .mockResolvedValueOnce([
        {
          ciJSON: "[{\"change_impact_id\":\"5D8FF9CC-6301-4086-91F8-1B06C2AF477D\",\"title\":\"Taxation Platform Budgeting Program\",\"risk_avg_prod\":8.000000000000000e+000},      {\"change_impact_id\":\"F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6\",\"title\":\"Taxation\",\"risk_avg_prod\":4.000000000000000e+000}]"
        },
        {
          impactedShgJSON: "[{\"changeimpactid\":\"BF6EA553-6E41-409C-B11F-095486134AFD\",\"stakeholder_ids\":\"ECC1E84B-470E-49E8-BDEA-8A838137860F\",\"stakeholders_impacted\":\"501-2000\"},{\"changeimpactid\":\"0A493AAB-6177-4EAD-8F35-1ADE42728935\",\"stakeholder_ids\":\"B0B5E460-E98C-45E9-8EE2-E1592C4F66B4\",\"stakeholders_impacted\":\"2001-5000\"}]"
        }
      ])
      .mockResolvedValueOnce([
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 2,
          Process: 5,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "C8E35370-E70A-44C7-82B4-2C0B03BAC8BC",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 4,
          Process: 2,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "7BC0638D-D541-43EB-8CC2-3C4BC4E626B1",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
      ]);
    const result = await getProgramProjectInsightsV3(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'communication',
      mockContext
    )
    expect(result.fatigueCommunicationV2).toEqual(undefined)
    expect(result.mostDelayedCommunicationV2).toEqual(undefined)
    expect(result.priorityEngagementCommunicationV2).toEqual(undefined)
  })

  it('success scenario with communication - program(single array) v2', async () => {
    sequelize.query
      .mockResolvedValue([
        {
          project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
          change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
          stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
          stakeholder_group_name: "test_level004001",
          people: 4,
          technology: 3,
          process: 4,
          perception_of_change: "Neutral",
        },

      ])
      .mockResolvedValueOnce([
        {
          ciJSON: "[{\"change_impact_id\":\"5D8FF9CC-6301-4086-91F8-1B06C2AF477D\",\"title\":\"Taxation Platform Budgeting Program\",\"risk_avg_prod\":8.000000000000000e+000},      {\"change_impact_id\":\"F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6\",\"title\":\"Taxation\",\"risk_avg_prod\":4.000000000000000e+000}]"
        },
        {
          impactedShgJSON: "[{\"changeimpactid\":\"BF6EA553-6E41-409C-B11F-095486134AFD\",\"stakeholder_ids\":\"ECC1E84B-470E-49E8-BDEA-8A838137860F\",\"stakeholders_impacted\":\"501-2000\"},{\"changeimpactid\":\"0A493AAB-6177-4EAD-8F35-1ADE42728935\",\"stakeholder_ids\":\"B0B5E460-E98C-45E9-8EE2-E1592C4F66B4\",\"stakeholders_impacted\":\"2001-5000\"}]"
        }
      ])
      .mockResolvedValueOnce([
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 2,
          Process: 5,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "C8E35370-E70A-44C7-82B4-2C0B03BAC8BC",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 4,
          Process: 2,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "7BC0638D-D541-43EB-8CC2-3C4BC4E626B1",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
      ]);
    const result = await getProgramProjectInsightsV3(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'communication',
      mockContext
    )
    expect(result.fatigueCommunicationV2).toEqual(undefined)
  })

  it('success scenario with change_impact - 1 Impact v2', async () => {
    sequelize.query
      .mockResolvedValue([
        {
          project_id: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
          change_impact_id: "2A63303D-736E-4C73-A7EB-19EF964AA568",
          stakeholder_id: "D22C5110-198C-4B53-B700-94507DD5F401",
          stakeholder_group_name: "test_level004001",
          people: 4,
          technology: 3,
          process: 4,
          perception_of_change: "Neutral",
        },

      ])
      .mockResolvedValueOnce([
        {
          ciJSON: "[{\"change_impact_id\":\"5D8FF9CC-6301-4086-91F8-1B06C2AF477D\",\"title\":\"Taxation Platform Budgeting Program\",\"risk_avg_prod\":8.000000000000000e+000},      {\"change_impact_id\":\"F5635ADD-6D2D-4E1D-8FA2-4A7A60BB90D6\",\"title\":\"Taxation\",\"risk_avg_prod\":4.000000000000000e+000}]"
        },
        {
          impactedShgJSON: "[{\"changeimpactid\":\"BF6EA553-6E41-409C-B11F-095486134AFD\",\"stakeholder_ids\":\"ECC1E84B-470E-49E8-BDEA-8A838137860F\",\"stakeholders_impacted\":\"501-2000\"},{\"changeimpactid\":\"0A493AAB-6177-4EAD-8F35-1ADE42728935\",\"stakeholder_ids\":\"B0B5E460-E98C-45E9-8EE2-E1592C4F66B4\",\"stakeholders_impacted\":\"2001-5000\"}]"
        }
      ])
      .mockResolvedValueOnce([
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 2,
          Process: 5,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "C8E35370-E70A-44C7-82B4-2C0B03BAC8BC",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
        {
          ProjectID: "025AFFDA-EA6E-4733-ACD3-FB5C9CB8B41D",
          People: 4,
          Process: 2,
          Technology: 5,
          StakeholderGroupName: "CFO",
          InfluenceLevel: 1,
          ChangeImpactID: "7BC0638D-D541-43EB-8CC2-3C4BC4E626B1",
          StakeholderID: "F983E34E-2321-41DF-B403-A6C3A500ED8E",
          PerceptionOfChange: "TBD",
          EstimateNoOfEmployees: "11-50",
        },
      ]);
    const result = await getProgramProjectInsightsV3(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'changeimpact',
      mockContext
    )
    expect(result).toHaveProperty('highestCICurrMonth')
  })

  //Stakeholder v3
  // it('success scenario with stakeholder-project', async () => {
  //   const mockResult = [
  //     [
  //       {
  //         totalAvg: 12,
  //         count: 2,
  //         StakeholderID: 12,
  //         StakeholderGroupName: 'SHG',
  //         InfluenceLevel: 1,
  //         fatigue_count: 4,
  //         People: 2,
  //         Process: 3,
  //         Technology: 1,
  //         Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]',
  //         ciJSON:
  //           '[{"change_impact_id":"454546-6767-76767-454545","risk_avg_prod":1,"title":"CP01","label":"L01","StakeholderGroupName":"SHGName", "InfluenceLevel":"Level1"}]',
  //       },
  //       {
  //         totalAvg: 12,
  //         count: 2,
  //         StakeholderID: 12,
  //         StakeholderGroupName: 'SHG',
  //         InfluenceLevel: 1,
  //         fatigue_count: 4,
  //         People: 2,
  //         Process: 3,
  //         Technology: 1,
  //         Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]',
  //         ciJSON:
  //           '[{"change_impact_id":"454546-6767-76767-454545","risk_avg_prod":1,"title":"CP01","label":"L01","StakeholderGroupName":"SHGName", "InfluenceLevel":"Level1"}]',
  //       },
  //       {
  //         impactedShgJSON:
  //           '[{"changeimpactid":"454546-6767-76767-454545","stakeholders_impacted":"TBD","risk_avg_prod":1,"title":"CP01","label":"L01","StakeholderGroupName":"SHGName", "InfluenceLevel":"Level1"}]',
  //       },
  //     ],
  //   ]

  //   sequelize.query.mockResolvedValue(mockResult)
  //   const result = await getProgramProjectInsightsV3(
  //     '96869-vfnrv-t9vgu89-4564',
  //     'PROJECT',
  //     'stakeholder',
  //     mockContext
  //   )
  //   expect(result).toHaveProperty('totalLevel04Groups')
  // })

  //Stakeholder v3
  it('success scenario with stakeholder-project', async () => {

    const result = await getProgramProjectInsightsV3(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'stakeholder',
      mockContext
    )
    expect(result).toHaveProperty('totalLevel04Groups')
  })

  it('success scenario with stakeholder - Program', async () => {
    const mockResult = [
      [
        {
          totalAvg: 12,
          count: 2,
          StakeholderID: 12,
          StakeholderGroupName: 'SHG',
          InfluenceLevel: 1,
          fatigue_count: 4,
          People: 2,
          Process: 3,
          Technology: 1,
          Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]',
          ciJSON:
            '[{"change_impact_id":"454546-6767-76767-454545","risk_avg_prod":1,"title":"CP01","label":"L01","StakeholderGroupName":"SHGName", "InfluenceLevel":"Level1"}]',
        },
        {
          totalAvg: 12,
          count: 2,
          StakeholderID: 12,
          StakeholderGroupName: 'SHG',
          InfluenceLevel: 1,
          fatigue_count: 4,
          People: 2,
          Process: 3,
          Technology: 1,
          Output_JSON: '[{"ProjectId":"wewe-vfnrv-t9vg344","OutputCode":1}]',
          ciJSON:
            '[{"change_impact_id":"454546-6767-76767-454545","risk_avg_prod":1,"title":"CP01","label":"L01","StakeholderGroupName":"SHGName", "InfluenceLevel":"Level1"}]',
        },
        {
          impactedShgJSON:
            '[{"changeimpactid":"454546-6767-76767-454545","stakeholders_impacted":"TBD","risk_avg_prod":1,"title":"CP01","label":"L01","StakeholderGroupName":"SHGName", "InfluenceLevel":"Level1"}]',
        },
      ],
    ]

    sequelize.query.mockResolvedValue(mockResult)
    const result = await getProgramProjectInsightsV3(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'stakeholder',
      mockContext
    )
    expect(result).toHaveProperty('totalLevel03Groups')
  })

  it('success scenario with completed handleCommunicationV2 - communication ', async () => {
    const mockCommunicationData = [
      {
        communicationId: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
        title: "comm",
        startDate: "2025-02-06 00:00:00.000",
        endDate: "2025-03-29 00:00:00.000",
        projectId: '5A996302-6B31-434E-B39D-ACD61803B1C2',
        projectName: 'projectfatigue',
        status: 'Completed',
        modifiedOn: "2025-03-12 12:16:35.480",
        days: 4,
        StakeholderID: "D22C5110-198C-4B53-B700-94507DD5F401",
        ciCount: 4,
        contentType: 3,
        empRange: '10-50'
      },
    ];

    getCompletedCommunication.mockResolvedValue(mockCommunicationData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'communication',
      'This month',
      'completed'
    );
    expect(getCompletedCommunication).toHaveBeenCalled();
    expect(result.completedCommunication).toEqual(mockCommunicationData);
  });

  it('success scenario with upcoming handleCommunicationV2 - communication ', async () => {
    const mockCommunicationData = [
      {
        communicationId: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
        title: "comm",
        startDate: "2025-02-06 00:00:00.000",
        endDate: "2025-03-29 00:00:00.000",
        projectId: '5A996302-6B31-434E-B39D-ACD61803B1C2',
        projectName: 'projectfatigue',
        status: 'Completed',
        modifiedOn: "2025-03-12 12:16:35.480",
        days: 4,
        StakeholderID: "D22C5110-198C-4B53-B700-94507DD5F401",
        ciCount: 4,
        contentType: 3,
        empRange: '10-50'
      },
    ];

    getUpcomingCommunication.mockResolvedValue(mockCommunicationData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'communication',
      'This month',
      'upcoming'
    );
    expect(getUpcomingCommunication).toHaveBeenCalled();
    expect(result.upcomingCommunication).toEqual(mockCommunicationData);
  });

  it('success scenario with delayed handleCommunicationV2 - communication ', async () => {
    const mockCommunicationData = [
      {
        communicationId: "EEE860BE-31F0-4E2D-B883-6F699244AFC0",
        title: "comm",
        startDate: "2025-02-06 00:00:00.000",
        endDate: "2025-03-29 00:00:00.000",
        projectId: '5A996302-6B31-434E-B39D-ACD61803B1C2',
        projectName: 'projectfatigue',
        status: 'Completed',
        modifiedOn: "2025-03-12 12:16:35.480",
        days: 4,
        StakeholderID: "D22C5110-198C-4B53-B700-94507DD5F401",
        ciCount: 4,
        contentType: 3,
        empRange: '10-50'
      },
    ];

    getDelayedCommunication.mockResolvedValue(mockCommunicationData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'communication',
      'This month',
      'delayed'
    );
    expect(getDelayedCommunication).toHaveBeenCalled();
    expect(result.delayedCommunication).toEqual(mockCommunicationData);
  });

  it('success scenario with getNeedAttentionStakeholderForProject - stakeholder ', async () => {
    const mockStakeholderData = [
      {
        "id": "FD119133-4973-443B-9F36-7184D7DF2548",
        "name": "SG2",
        "estimateNoOfEmployees": "101-500",
        "influence": "Medium",
        "involvement": "Low",
        "impactScore": 5,
        "impactLevel": "Very high",
        "perception": "Negative",
        "totalCi": 9,
        "totalComm": 1,
        "mostImpactedSubCategory": "People"
      },
    ];

    getNeedAttentionStakeholderForProject.mockResolvedValue(mockStakeholderData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'stakeholder',
      'This month',
      'needsAttention'
    );
    expect(getNeedAttentionStakeholderForProject).toHaveBeenCalled();
    expect(result.needsAttention).toEqual(mockStakeholderData);
  });

  it('success scenario with getNeedAttentionStakeholderForProgram - stakeholder ', async () => {
    const mockStakeholderData = [
      {
        "name": "Accounting",
        "numOfProjectsMapped": 3,
        "estimateNoOfEmployees": "501-2000",
        "involvement": "Medium",
        "influence": "Medium",
        "impactScore": 5,
        "impactLevel": "Very high",
        "priorityScore": 1,
        "mostImpactedSubCategory": "People",
        "perception": "TBD",
        "totalCi": 14,
        "totalComm": 1,
        "id": "F57840DE-262F-4B41-B49A-F7431A0C043F"
      },
    ];

    getNeedAttentionStakeholderForProgram.mockResolvedValue(mockStakeholderData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'stakeholder',
      'This month',
      'needsAttention'
    );
    expect(getNeedAttentionStakeholderForProgram).toHaveBeenCalled();
    expect(result.needsAttention).toEqual(mockStakeholderData);
  });
  
  it('success scenario with getNeedAttentionStakeholderForProgram - stakeholder ', async () => {
    const mockStakeholderData = [
      {
        "name": "Accounting",
        "numOfProjectsMapped": 3,
        "estimateNoOfEmployees": "501-2000",
        "involvement": "Medium",
        "influence": "Medium",
        "impactScore": 5,
        "impactLevel": "Very high",
        "priorityScore": 1,
        "mostImpactedSubCategory": "People",
        "perception": "TBD",
        "totalCi": 14,
        "totalComm": 1,
        "id": "F57840DE-262F-4B41-B49A-F7431A0C043F"
      },
    ];

    getNeedAttentionStakeholderForProgram.mockResolvedValue(mockStakeholderData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'stakeholder',
      'This month',
      'needsAttention'
    );
    expect(getNeedAttentionStakeholderForProgram).toHaveBeenCalled();
    expect(result.needsAttention).toEqual(mockStakeholderData);
  });

  it('success scenario with handleChangeImpactV3 - impact change', async () => {
    const mockStakeholderData = {
      projectId: '5A996302-6B31-434E-B39D-ACD61803B1C2',
      changeImpact: 'High',
      impactScore: 9,
    };

    getMostImpactedCategoryCurrentMonthV2.mockResolvedValue(mockStakeholderData);

    // handleChangeImpactV3.mockResolvedValue(mockImpactData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'changeimpact',
      'This month'
    );
    expect(getMostImpactedCategoryCurrentMonthV2).toHaveBeenCalled();

    // expect(handleChangeImpactV3).toHaveBeenCalled();
    expect(result.mostImpactedCategoryCurrMonth).toEqual(mockStakeholderData);
  });


  it('success scenario with getNeedAttentionStakeholderForProgram - CI PROGRAM', async () => {
    const mockStakeholderData = [
      {
        "name": "Accounting",
        "numOfProjectsMapped": 3,
        "estimateNoOfEmployees": "501-2000",
        "involvement": "Medium",
        "influence": "Medium",
        "impactScore": 5,
        "impactLevel": "Very high",
        "priorityScore": 1,
        "mostImpactedSubCategory": "People",
        "perception": "TBD",
        "totalCi": 14,
        "totalComm": 1,
        "id": "F57840DE-262F-4B41-B49A-F7431A0C043F"
      },
    ];

    getMostImpactedStakeholderGroupV3.mockResolvedValue(mockStakeholderData);
    getHighestChangeImpactCurrentMonthV3.mockResolvedValue(mockStakeholderData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROGRAM',
      'changeimpact',
      'This month',
      'needsAttention'
    );

    expect(getMostImpactedStakeholderGroupV3).toHaveBeenCalled();
    expect(getHighestChangeImpactCurrentMonthV3).toHaveBeenCalled();

    expect(result.mostImpactedLevel03Data).toEqual(mockStakeholderData);
  });

  it('success scenario with getNeedAttentionStakeholderForProgram - CI PROJECT', async () => {
    const mockStakeholderData = [
      {
        "name": "Accounting",
        "numOfProjectsMapped": 3,
        "estimateNoOfEmployees": "501-2000",
        "involvement": "Medium",
        "influence": "Medium",
        "impactScore": 5,
        "impactLevel": "Very high",
        "priorityScore": 1,
        "mostImpactedSubCategory": "People",
        "perception": "TBD",
        "totalCi": 14,
        "totalComm": 1,
        "id": "F57840DE-262F-4B41-B49A-F7431A0C043F"
      },
    ];

    getMostImpactedStakeholderGroupV3.mockResolvedValue(mockStakeholderData);
    getHighestChangeImpactCurrentMonthV3.mockResolvedValue(mockStakeholderData);

    const result = await getProgramProjectInsightsV4(
      '96869-vfnrv-t9vgu89-4564',
      'PROJECT',
      'changeimpact',
      'This month',
      'needsAttention'
    );

    expect(getMostImpactedStakeholderGroupV3).toHaveBeenCalled();
    expect(getHighestChangeImpactCurrentMonthV3).toHaveBeenCalled();

    expect(result.mostImpactedLevel04Data).toEqual(mockStakeholderData);
  });


})

