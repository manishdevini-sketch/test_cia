jest.mock("../../config/database", () => require("../../config/mockSequelize"));
const sequelize = require("../../config/mockSequelize");
const { API_ROLES, CustomError } = require('@cp/common');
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

const { getReferenceDataV5 } = require("../../controller/ReferenceDataController");

const mockContext = {
    roles: [
        API_ROLES.EnterpriseAdminEditor
    ],
    userInfoUId: 'myUserId',
}

const mockResult = [
  [
    { Location1UId: '4F15FEB5-E5AE-48F2-A710-33D321895015', LocationLevel1: 'India',
      Location2UId: '4F15FEB5-E5AE-48F2-A710-33D321895016', LocationLevel2: 'AP',
      Location3UId: '4F15FEB5-E5AE-48F2-A710-33D321895017', LocationLevel3: 'Tirupati'},
      { Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895111',
      Level02UId: '',
      Level03UId: '',
      Level04UId:'',
      Level1: 'CTOrg',
      Level2: '',
      Level3: '',
      Level4: ''},
    { Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895011',
      Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895022',
      Level03UId: '',
      Level04UId:'',
      Level1: 'CTOrg',
      Level2: 'CTBA',
      Level3: '',
      Level4: ''},
      { Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895112',
      Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895113',
      Level03UId: '4F15FEB5-E5AE-48F2-A710-33D321895114',
      Level04UId:'',
      Level1: 'CTOrg',
      Level2: 'CTBA',
      Level3: 'CTSubBA',
      Level4: '',
      personaId: '4F15FEB5-E5AE-48F2-A710-33D321895001'
    },
    { Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895001',
      Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895002',
      Level03UId: '4F15FEB5-E5AE-48F2-A710-33D321895003',
      Level04UId:'4F15FEB5-E5AE-48F2-A710-33D321895004',
      Level1: 'CTOrg',
      Level2: 'CTBA',
      Level3: 'CTSubBA',
      Level4: 'SHG',
      personaId: '4F15FEB5-E5AE-48F2-A710-33D321895001'
    },
    { Level01UId: '4F15FEB5-E5AE-48F2-A710-33D321895008',
      Level02UId: '4F15FEB5-E5AE-48F2-A710-33D321895005',
      Level03UId: '4F15FEB5-E5AE-48F2-A710-33D321895006',
      Level04UId:'4F15FEB5-E5AE-48F2-A710-33D321895007',
      Level1: 'CTOrg',
      Level2: 'CTBA',
      Level3: 'CTSubBA',
      Level4: 'SHG',
      personaId: ''
    },
    {persona: '758949-343434', Level04PersonaMapUId: '758949-343434', PersonaName: 'PerName'},
    { ProjectWorkStreamMapUId: null, WorkStreamName: null },
    { ProjectWorkStreamMapUId: '7E76CE85-188E-4EEF-A840-62E1058983CA', WorkStreamName: 'workStream1' },
    {
      ClientLanguageMapUId: 'DFB304EA-40CD-4DAF-8BC1-00F957E54041',
      LanguageName: 'Arabic\r\n'
    },
    {
      ProjectName: 'USTEST',
      ProjectUId: 'FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B',
      ChangeImpactUId: '7959857E-ED13-4385-97A2-F6548270E2D1',
      Title: 'CI009',
      Status: 'Draft'
    },
    {
      ChannelUID: '3FFFBD5F-33E7-45CE-B07C-3A991B562D17',
      ChannelName: 'In-person Event'
    },
    {
      ContenttypeUID: '27EE8396-504E-42F9-9179-14D05FD778B1',
      ContentTypeName: '1:1 Meeting'
    },
    {
      Name: 'USTEST',
      ProjectDependencies: 'FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B'
    },
    {
      BussinessProcessLevel1: 'A',
      BussinessProcessLevel2: 'B',
      BussinessProcessLevel3: 'C',
      BussinessProcessLevel1UId: '3F15FEB5-E5AE-48F2-A710-33D32189501C',
      BussinessProcessLevel2UId: '0AC46BC0-CE5D-4C70-8E77-708B26F1E27D',
      BussinessProcessLevel3UId: '3FDA2F24-95E9-430B-B036-BF0A6A4E1B1A'
    },
    { organizationUId: '4F15FEB5-E5AE-48F2-A710-33D321895011',
      businessAreaUId: '3F15FEB5-E5AE-48F2-A710-33D32189501C',
      subbusinessAreaUId: '3FDA2F24-95E9-430B-B036-BF0A6A4E1B1A',
      organization: 'CTOrg',
      businessArea: 'CTBA',
      subbusinessArea: 'CTSubBA'
      },
  ],
  53
];

const mockResultNull = [[{}]];
describe("getReferenceDataV5", () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  it("Success Scenario", async () => {  
    sequelize.query.mockResolvedValue(mockResult);
    const result = await getReferenceDataV5("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", mockContext);
    expect(result).toHaveProperty("workstreams");
  });

  it("Success Scenario - null values", async () => {  
    sequelize.query.mockResolvedValue(mockResultNull);
    const result = await getReferenceDataV5("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", mockContext);
    expect(result).toHaveProperty("workstreams");
  });

  it("Catch Block error handling", async () => {
    sequelize.query.mockResolvedValue(()=>{
        throw new Error
    });
    await expect(
      getReferenceDataV5("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", mockContext)
    ).rejects.toThrow(Error);
  });

  it("Catch Block error handling - Custom error", async () => {
    sequelize.query.mockResolvedValue([[{ ERROR: "404" }]]);
    await expect(
      getReferenceDataV5("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", mockContext)
    ).rejects.toThrow(CustomError);
  });

  it("Catch Block error handling - Generic error", async () => {
    sequelize.query.mockResolvedValue([[{ ERROR: "Generic" }]]);
    await expect(
      getReferenceDataV5("FFB98AF6-3FC3-4E9E-9B2F-BCCB1D1FD48B", "70247FCD-7ABC-41E2-8C33-81A8158BD714", "PROJECT", mockContext)
    ).rejects.toThrow(Error);
  });
});
