const {
    DataNotFound,
    InternalError,
  } = require('@cp/common')
  const XlsxPopulate = require("xlsx-populate")
  const sequelize = require("../../config/database")
const { getClientLabelDetails } = require('../../controller/AdminController')

  const { getBlockBlobClient } = require("../../utils/blob-client")
  const {
    
    tgpsTemplateExport,tgpsTemplateExportV2
  } = require("../../controller/TGPSController")
  
  

  jest.mock("../../config/database", () => {
    const originalModule = jest.requireActual("../../config/mockSequelize")
    return {
      ...originalModule,
      query: jest.fn(),
      QueryTypes: {
        RAW: "raw",
      },
      define: jest.fn(),
    }
  })
  jest.mock('../../controller/AdminController', () => ({ 
    getClientLabelDetails: jest.fn(),
    tgpsTemplate:jest.fn(),
  }))
  jest.mock("xlsx-populate")
  jest.mock("../../utils/blob-client", () => ({
    getBlockBlobClient: jest.fn(),
    streamToBuffer: jest
      .fn()
      .mockResolvedValue(
        "<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>"
      ),
  }))

  describe('TGPSController', () => {
    describe('tgpsTemplateExport', () => {
        const clientUId = '6d3ec721-1688-48ab-81ef-1bd212514a95'
        const data = [
          {
            'LanguageName': "English",
          },
        ];
    
        beforeEach(() => {
          sequelize.query.mockImplementation((query) => ([data]))
        })
    
        afterEach(() => {
          jest.clearAllMocks()
        })
    
        it("success scenario", async () => {
          getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest
              .fn()
              .mockResolvedValue(
                `#,Email Address,Level 1,Level 2
                1,user1@ds.dev.accenture.com,Level01,Level02
                `
              ),
          })
    
          XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(data)),
            
            sheet: jest.fn(() => ({
             
                cell: jest.fn(() => ({
                  value: jest.fn(() => {
                    return "Mocked Cell Value"
                  }),
                })),
            })),
          })
          getClientLabelDetails.mockResolvedValue({
            location1: "Locations Level 1",
            location2: "Locations Level 2",
            location3: "Locations Level 3",
            level01: "Level 1",
            level02: "Level 2",
            level03: "Level 3",
            level04: "Level 4",
            processLevel1: "Business Process Level 1",
            processLevel2: "Business Process Level 2",
            processLevel3: "Business Process Level 3",
          }
          )
          sequelize.query.mockImplementation((query) => {
            const data = query.split(" ")
            if (data.includes("[usp_getlevel1andlevel2]")) {
              return [
                [
                  {
                    Level01: "A",
                    Level02: "B",
                  },
                  {
                    Level01: "Business Process Teams",
                    Level02: "Operations Team|Finance Team|Sales and Marketing Team|HR Team",
                  },
                  {
                    Level01: "check1231",
                    Level02: "check1232",
                  },
                  {
                    Level01: "check123111",
                    Level02: "check123112",
                  },
                  {
                    Level01: "checknew123111",
                    Level02: "checknew123112",
                  },
                  {
                    Level01: "Executive Leadership",
                    Level02: "Functional Leadership|Corporate Leadership",
                  },
                  {
                    Level01: "IT Department",
                    Level02: "IT Leadership",
                  },
                  {
                    Level01: "new sample 111",
                    Level02: "new sample 222",
                  },
                  {
                    Level01: "new sample 1114",
                    Level02: "new sample 2224",
                  },
                  {
                    Level01: "Project Management",
                    Level02: "Project Leadership|Change Lead",
                  },
                  {
                    Level01: "SAA1",
                    Level02: "SBB1|SAB1",
                  },
                  {
                    Level01: "sample1231",
                    Level02: "sample1232",
                  },
                  {
                    Level01: "sample12311",
                    Level02: "sample12322",
                  },
                  {
                    Level01: "sample12311 new",
                    Level02: "sample12322 new",
                  },
                  {
                    Level01: "SAP Steering Committee",
                    Level02: "Steering Leadership|Steering members|Steering Leadership",
                  },
                  {
                    Level01: "Support and Training",
                    Level02: "Support Team|Training Team",
                  },
                  {
                    Level01: "TestOrg22-23",
                    Level02: "BA22-23",
                  },
                ],
                17,
              ]
            } else
              return [
                [
                  {
                    'LanguageName': "English",
                  },
                ],
              ]
          })
          
          const result = await tgpsTemplateExport(clientUId)
          expect(result.fileBuffer).toBeInstanceOf(Buffer)
        })
      
        it("should throw blob storage error", async () => {
          getBlockBlobClient.mockImplementation(() => {
            throw new InternalError('error')
          })
          await expect(tgpsTemplateExport(clientUId)).rejects.toThrow(InternalError);
        });
      })

      describe('tgpsTemplateExportV2', () => {
        const clientUId = '6d3ec721-1688-48ab-81ef-1bd212514a95'
        const data = [
          {
            'Email Address': "user1@accenture.com",
            'Level 1': "Level01",
            'Level 2': "Level02"
          },
        ];
    
        beforeEach(() => {
          sequelize.query.mockImplementation((query) => ([data]))
        })
    
        afterEach(() => {
          jest.clearAllMocks()
        })
    
        it("success scenario", async () => {
          getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest
              .fn()
              .mockResolvedValue(
                `#,Email Address,Level 1,Level 2
                1,user1@ds.dev.accenture.com,Level01,Level02
                `
              ),
          })
    
          XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(data)),
            
            sheet: jest.fn(() => ({
             
                cell: jest.fn(() => ({
                  value: jest.fn(() => {
                    return "Mocked Cell Value"
                  }),
                })),
            })),
          })
          getClientLabelDetails.mockResolvedValue({
            location1: "Locations Level 1",
            location2: "Locations Level 2",
            location3: "Locations Level 3",
            level01: "Level 1",
            level02: "Level 2",
            level03: "Level 3",
            level04: "Level 4",
            processLevel1: "Business Process Level 1",
            processLevel2: "Business Process Level 2",
            processLevel3: "Business Process Level 3",
          }
          )
          sequelize.query.mockImplementation((query) => {
            const data = query.split(" ")
            if (data.includes("[usp_getlevel1andlevel2_v2]")) {
              return [
                [
                  {
                    Level01: "A",
                    Level02: "B",
                  },
                  {
                    Level01: "Business Process Teams",
                    Level02: "Operations Team|Finance Team|Sales and Marketing Team|HR Team",
                  },
                  {
                    Level01: "check1231",
                    Level02: "check1232",
                  },
                  {
                    Level01: "check123111",
                    Level02: "check123112",
                  },
                  {
                    Level01: "checknew123111",
                    Level02: "checknew123112",
                  },
                  {
                    Level01: "Executive Leadership",
                    Level02: "Functional Leadership|Corporate Leadership",
                  },
                  {
                    Level01: "IT Department",
                    Level02: "IT Leadership",
                  },
                  {
                    Level01: "new sample 111",
                    Level02: "new sample 222",
                  },
                  {
                    Level01: "new sample 1114",
                    Level02: "new sample 2224",
                  },
                  {
                    Level01: "Project Management",
                    Level02: "Project Leadership|Change Lead",
                  },
                  {
                    Level01: "SAA1",
                    Level02: "SBB1|SAB1",
                  },
                  {
                    Level01: "sample1231",
                    Level02: "sample1232",
                  },
                  {
                    Level01: "sample12311",
                    Level02: "sample12322",
                  },
                  {
                    Level01: "sample12311 new",
                    Level02: "sample12322 new",
                  },
                  {
                    Level01: "SAP Steering Committee",
                    Level02: "Steering Leadership|Steering members|Steering Leadership",
                  },
                  {
                    Level01: "Support and Training",
                    Level02: "Support Team|Training Team",
                  },
                  {
                    Level01: "TestOrg22-23",
                    Level02: "BA22-23",
                  },
                ],
                17,
              ]
            } 
          })
          
          const result = await tgpsTemplateExportV2(clientUId)
          expect(result.fileBuffer).toBeInstanceOf(Buffer)
        })
      
        it("should throw blob storage error", async () => {
          getBlockBlobClient.mockImplementation(() => {
            throw new InternalError('error')
          })
          await expect(tgpsTemplateExportV2(clientUId)).rejects.toThrow(InternalError);
        });
      })
  })    
