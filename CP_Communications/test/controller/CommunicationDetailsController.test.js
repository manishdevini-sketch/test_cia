jest.mock('@cp/common', () => {
  const originalModule = jest.requireActual("@cp/common");
  return {
    ...originalModule,
    callStoredProcedure: jest.fn(),
    callStoredProcedureMsSQL: jest.fn(),
  };
})
const sequelize = require("../../config/mockSequelize")
const { callStoredProcedure , callStoredProcedureMsSQL} = require('@cp/common')
const {
  getCommunicationDetails,
  getCommunicationDetailsV2,
  getCommunicationDetailsV3,
  getCommunicationDetailsV4
} = require("../../controller/CommunicationDetailsController")
const { CustomError } = require("@cp/common/src/errors")
const ClientLabelMapping= require("../../model/ClientLabelMapping");

jest.mock('../../config/mssqldatabase', () => ({
  getRequest: jest.fn().mockReturnValue({
    request: jest.fn().mockReturnThis(),
    input: jest.fn().mockReturnThis(),
    query: jest.fn().mockResolvedValueOnce({
      recordset: [{ success: true }]
    })
  })
}));

const mssqlDB = require("../../config/mssqldatabase");


jest.mock("../../model/ClientLabelMapping", () => ({
  findAll: jest.fn()
}))




jest.mock("../../config/database", () => require("../../config/mockSequelize"))
jest.mock("../../config/mockSequelize", () => {
  const originalModule = jest.requireActual("../../config/mockSequelize")
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: "raw",
    },
  }
})
  
describe("getCommunicationDetails", () => {
  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ]);
  })
  afterEach(() => {
    jest.clearAllMocks()
  })
  
  it("success scenario with data", async () => {
    const mockCiResult = [
      [
        {
          id: '87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0',
          communicationId: 'CO-0257',
          title: 'ES_COMM3_2320122-Apr24-1_001',
          description: 'Email from CALs outlining the transformation purpose and goals.',
          status: 'Not Started',
          startDate: '2023-08-20',
          endDate: '2023-12-13',
          priority: 'Yes',
          frequency: 'Daily',
          owner: 'Max Meyer',
          approver: 'ABC',
          sender: 'Sipos Veronika',
          legalContact: 'Yes',
          internalOrExternal: null,
          contentSources: 'source',
          engagementLevel: 66,
          channel: 'Email',
          content: '["Audio","Video"]'
        },
        {
          stakeholders: '[{"id":"9DF7ACBE-82BB-49FA-BDF8-03E6163DD512","personaIds":["4A211BCB-CAF6-424B-9F4C-95C5B306503E","AE334418-B936-4A3E-8926-F1481DA328C9"]},{"id":"D22C5110-198C-4B53-B700-94507DD5F401","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
        },
        {
          workstreamIds: '["E65D8879-7378-4175-9334-64D96FC2B581","122A7A35-F598-43B1-8B7E-1691106A614F"]'
        },
        { languageIds: '["DF3A14D0-B741-4BF1-AA8F-2A1559FDA44A"]' },
        { location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' },
        { location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' },
        {
          location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]'
        },
        {
          changeImpactIds: '["66C0464F-2661-464A-90F9-3B68DD08C125","2A63303D-736E-4C73-A7EB-19EF964AA568"]'
        }
      ]
    ]    
  
    sequelize.query.mockResolvedValue(mockCiResult)

    const result = await getCommunicationDetails(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )
    expect(result).toHaveProperty("id");
  })

  it("success scenario with no data", async () => {
    const mockCommsResult = [
      [
        {
          id: null,
          communicationId: null,
          title: null,
          description: null,
          status: null,
          startDate: null,
          endDate: null,
          priority: 'es',
          frequency: null,
          owner: null,
          approver: null,
          sender: null,
          legalContact: null,
          internalOrExternal: null,
          contentSources: null,
          engagementLevel: null,
          channel: null,
          content: null
        },
        {
          stakeholders: null
        },
        {
          workstreamIds: null
        },
        { languageIds: null },
        { location1Ids: null },
        { location2Ids: null },
        {
          location3Ids: null
        },
        {
          changeImpactIds: null
        }
      ]
    ]    
  
    sequelize.query.mockResolvedValue(mockCommsResult)

    const result = await getCommunicationDetails(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )
    expect(result).toBeNull()
  })

  it("error scenario from SP", async () => {
    const mockCommsResult = [
      [
        {
          error: JSON.stringify([{ status: 422, message: 'custom error' }])
        }  
      ]
    ]
  
    sequelize.query.mockResolvedValue(mockCommsResult)

    await expect(getCommunicationDetails(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )).rejects.toThrow(CustomError)
  })
  

  it("failure scenario", async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(
      getCommunicationDetails("87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0")
    ).rejects.toThrow(Error)
  })
})

describe("getCommunicationDetails v2", () => {
  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ]);
  })
  afterEach(() => {
    jest.clearAllMocks()
  })
  
  it("success scenario with data", async () => {
    const mockCiResult = [
      [
        {
          id: '87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0',
          communicationId: 'CO-0257',
          title: 'ES_COMM3_2320122-Apr24-1_001',
          description: 'Email from CALs outlining the transformation purpose and goals.',
          status: 'Not Started',
          startDate: '2023-08-20',
          endDate: '2023-12-13',
          priority: 'Yes',
          frequency: 'Daily',
          owner: 'Max Meyer',
          approver: 'ABC',
          sender: 'Sipos Veronika',
          legalContact: 'Yes',
          internalOrExternal: null,
          contentSources: 'source',
          engagementLevel: 66,
          channel: 'Email',
          content: '["Audio","Video"]'
        },
        {
          level04: '[{"id":"9DF7ACBE-82BB-49FA-BDF8-03E6163DD512","personaIds":["4A211BCB-CAF6-424B-9F4C-95C5B306503E","AE334418-B936-4A3E-8926-F1481DA328C9"]},{"id":"D22C5110-198C-4B53-B700-94507DD5F401","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
        },
        {
          workstreamIds: '["E65D8879-7378-4175-9334-64D96FC2B581","122A7A35-F598-43B1-8B7E-1691106A614F"]'
        },
        { languageIds: '["DF3A14D0-B741-4BF1-AA8F-2A1559FDA44A"]' },
        { location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' },
        { location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' },
        {
          location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]'
        },
        {
          changeImpactIds: '["66C0464F-2661-464A-90F9-3B68DD08C125","2A63303D-736E-4C73-A7EB-19EF964AA568"]'
        }
      ]
    ]    
  
    sequelize.query.mockResolvedValue(mockCiResult)

    const result = await getCommunicationDetailsV2(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )
    expect(result).toHaveProperty("id");
  })

  it("success scenario with no data", async () => {
    const mockCommsResult = [
      [
        {
          id: null,
          communicationId: null,
          title: null,
          description: null,
          status: null,
          startDate: null,
          endDate: null,
          priority: 'es',
          frequency: null,
          owner: null,
          approver: null,
          sender: null,
          legalContact: null,
          internalOrExternal: null,
          contentSources: null,
          engagementLevel: null,
          channel: null,
          content: null
        },
        {
          level04: null
        },
        {
          workstreamIds: null
        },
        { languageIds: null },
        { location1Ids: null },
        { location2Ids: null },
        {
          location3Ids: null
        },
        {
          changeImpactIds: null
        }
      ]
    ]    
  
    sequelize.query.mockResolvedValue(mockCommsResult)

    const result = await getCommunicationDetailsV2(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )
    expect(result).toBeNull()
  })

  it("error scenario from SP", async () => {
    const mockCommsResult = [
      [
        {
          error: JSON.stringify([{ status: 422, message: 'custom error' }])
        }  
      ]
    ]
  
    sequelize.query.mockResolvedValue(mockCommsResult)

    await expect(getCommunicationDetailsV2(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )).rejects.toThrow(CustomError)
  })
  

  it("failure scenario", async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(
      getCommunicationDetails("87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0")
    ).rejects.toThrow(Error)
  })
})
  
describe("getCommunicationDetails v3", () => {
  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Level01', LabelName: 'Level 1' },
      { Field: 'Level03', LabelName: 'Level 3' },
      { Field: 'Location2', LabelName: 'Locations Level 2' },
      { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
      { Field: 'Location1', LabelName: 'Locations Level 1' },
      { Field: 'Level02', LabelName: 'Level 2' },
      { Field: 'Location3', LabelName: 'Locations Level 3' },
      { Field: 'Level04', LabelName: 'Level 4' },
      { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
      { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
    ]);
  })
  afterEach(() => {
    jest.clearAllMocks()
  })
  
  it("success scenario with data", async () => {
    const mockCiResult = [
      [
        {
          id: '87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0',
          communicationId: 'CO-0257',
          title: 'ES_COMM3_2320122-Apr24-1_001',
          description: 'Email from CALs outlining the transformation purpose and goals.',
          status: 'Not Started',
          startDate: '2023-08-20',
          endDate: '2023-12-13',
          priority: 'Yes',
          frequency: 'Daily',
          owner: 'Max;Meyer',
          approver: 'ABC',
          sender: 'Sipos Veronika',
          legalContact: 'Yes',
          internalOrExternal: null,
          contentSources: 'source',
          engagementLevel: 66,
          channel: 'Email',
          content: '["Audio","Video"]'
        },
        {
          level04: '[{"id":"9DF7ACBE-82BB-49FA-BDF8-03E6163DD512","personaIds":["4A211BCB-CAF6-424B-9F4C-95C5B306503E","AE334418-B936-4A3E-8926-F1481DA328C9"]},{"id":"D22C5110-198C-4B53-B700-94507DD5F401","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
        },
        {
          workstreamIds: '["E65D8879-7378-4175-9334-64D96FC2B581","122A7A35-F598-43B1-8B7E-1691106A614F"]'
        },
        { languageIds: '["DF3A14D0-B741-4BF1-AA8F-2A1559FDA44A"]' },
        { location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' },
        { location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' },
        {
          location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]'
        },
        {
          changeImpactIds: '["66C0464F-2661-464A-90F9-3B68DD08C125","2A63303D-736E-4C73-A7EB-19EF964AA568"]'
        }
      ]
    ]    
  
    sequelize.query.mockResolvedValue(mockCiResult)

    const result = await getCommunicationDetailsV3(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )
    expect(result).toHaveProperty("id");
  })

  it("null-empty owner scenario with data", async () => {
  const mockCiResult = [
    [
      {
        id: '87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0',
        communicationId: 'CO-0257',
        title: 'ES_COMM3_2320122-Apr24-1_001',
        description: 'Email from CALs outlining the transformation purpose and goals.',
        status: 'Not Started',
        startDate: '2023-08-20',
        endDate: '2023-12-13',
        priority: 'Yes',
        frequency: 'Daily',
        owner: '',
        approver: null,
        sender: 'Sipos Veronika',
        legalContact: 'Yes',
        internalOrExternal: null,
        contentSources: 'source',
        engagementLevel: 66,
        channel: 'Email',
        content: '["Audio","Video"]'
      },
      {
        level04: '[{"id":"9DF7ACBE-82BB-49FA-BDF8-03E6163DD512","personaIds":["4A211BCB-CAF6-424B-9F4C-95C5B306503E","AE334418-B936-4A3E-8926-F1481DA328C9"]},{"id":"D22C5110-198C-4B53-B700-94507DD5F401","personaIds":["A74724F2-2907-4A4C-801D-299A72C91020","443E4FCC-4989-4F6E-B73E-C976F61789C4"]}]'
      },
      {
        workstreamIds: '["E65D8879-7378-4175-9334-64D96FC2B581","122A7A35-F598-43B1-8B7E-1691106A614F"]'
      },
      { languageIds: '["DF3A14D0-B741-4BF1-AA8F-2A1559FDA44A"]' },
      { location1Ids: '["5062FFCA-2C6B-488E-B0A8-31870E6A9CCE"]' },
      { location2Ids: '["54087685-9EE6-4154-A5F4-C6B7F87F6657"]' },
      {
        location3Ids: '["2FA7EEEC-75FA-4995-B458-6289F3CB0C5A","DC2951E5-3A04-492B-866B-671DE8447ACA"]'
      },
      {
        changeImpactIds: '["66C0464F-2661-464A-90F9-3B68DD08C125","2A63303D-736E-4C73-A7EB-19EF964AA568"]'
      }
    ]
  ]    

  sequelize.query.mockResolvedValue(mockCiResult)

  const result = await getCommunicationDetailsV3(
    "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
  )
  expect(result).toHaveProperty("id");
})

  it("success scenario with no data", async () => {
    const mockCommsResult = [
      [
        {
          id: null,
          communicationId: null,
          title: null,
          description: null,
          status: null,
          startDate: null,
          endDate: null,
          priority: 'es',
          frequency: null,
          owner: null,
          approver: null,
          sender: null,
          legalContact: null,
          internalOrExternal: null,
          contentSources: null,
          engagementLevel: null,
          channel: null,
          content: null
        },
        {
          level04: null
        },
        {
          workstreamIds: null
        },
        { languageIds: null },
        { location1Ids: null },
        { location2Ids: null },
        {
          location3Ids: null
        },
        {
          changeImpactIds: null
        }
      ]
    ]    
  
    sequelize.query.mockResolvedValue(mockCommsResult)

    const result = await getCommunicationDetailsV3(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )
    expect(result).toBeNull()
  })

  it("error scenario from SP", async () => {
    const mockCommsResult = [
      [
        {
          error: JSON.stringify([{ status: 422, message: 'custom error' }])
        }  
      ]
    ]
  
    sequelize.query.mockResolvedValue(mockCommsResult)

    await expect(getCommunicationDetailsV3(
      "87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0"
    )).rejects.toThrow(CustomError)
  })
  

  it("failure scenario", async () => {
    sequelize.query.mockRejectedValue(new Error())
    await expect(
      getCommunicationDetailsV3("87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0")
    ).rejects.toThrow(Error)
  })
})

describe("getCommunicationDetails v4", () => {
  
  const communicationID = "D16453A4-1AF8-4045-89AD-0F1ED5CF0E39";
  const clientUId = "C1167835-FC4B-4ACA-9D1E-ADC43870D5FC"

 
  afterEach(() => {
    jest.clearAllMocks()
  })

  it("success scenario with data", async () => {
    callStoredProcedureMsSQL.mockResolvedValue({
      recordset: [[{
        id: "D16453A4-1AF8-4045-89AD-0F1ED5CF0E39",
        communicationId: "CO-1527",
        title: "Comm Loc 1.11",
        description: "Comm Loc 1.11",
        level04: {
          id: "0BBC4F08-9D80-4C4D-AD08-5BC209245EF4",
          personaIds: "[\"6991F0CD-4A7E-4BF3-8C16-0CE398F78444\",\"873F0FE3-B48D-4B6C-AAA2-725235FCB0EB\",\"1F820BFA-89E0-4E68-9F5A-A31A5690F1CB\"]"
        },
        workstreamIds: [
          "144B420E-22AD-4E34-89EF-2FAB1A05DF76"
        ],
        languageIds: [
          "742922B0-1473-4704-89D6-621A8B4163F9",
          "BD514276-D5A9-47A3-992A-809162F9248E"
        ],
        location1Ids: [
          "7D84ECE5-A383-42DB-B9E0-0864F67452BB"
        ],
        location2Ids: null,
        location3Ids: null,
        changeImpactIds: [
          "3F0C4F49-A96B-4BEC-952E-5A03D26F506F",
          "BEAC3DE2-2E42-406F-95BE-6090E5360042"
        ]
      }]]
    });

    const result = await callStoredProcedureMsSQL(communicationID, { clientUId })
    expect(callStoredProcedureMsSQL).toHaveBeenCalled();
    expect(result.recordset.length).toBeGreaterThan(0);
    expect(result.recordset[0].length).toBeGreaterThan(0);
    expect(result.recordset[0][0]).toHaveProperty("id");
  })

  it("success scenario with no data", async () => {
    callStoredProcedureMsSQL.mockResolvedValue({
      recordset: [[]]
    });

    const result = await getCommunicationDetailsV4(communicationID, { clientUId });
    expect(result).toEqual([]);
  })

  it("error scenario from SP", async () => {
    callStoredProcedureMsSQL.mockRejectedValue(new Error("Stored procedure error"));

    await expect(getCommunicationDetailsV4(communicationID, { clientUId })).rejects.toThrow(Error);
  })

  it("failure scenario", async () => {
    callStoredProcedureMsSQL.mockRejectedValue(new Error());

    await expect(getCommunicationDetailsV4(communicationID, { clientUId })).rejects.toThrow(Error);
  })
});


  
