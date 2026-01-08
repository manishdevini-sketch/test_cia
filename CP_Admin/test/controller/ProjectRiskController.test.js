const sequelize = require('../../config/database')
const { getProjectRiskProfile, getProjectRiskProfileV2 } = require('../../controller/ProjectRiskController')
const {
    callStoredProcedure, convertToNewLine  
  } = require('@cp/common')

  const {
    getBussinessImpactRisk,    
    getavganticipatedperception,
    calculateRiskProfileAndPrepareResponse,
  } = require('@cp/common/src/services/risk-components')

jest.mock('@cp/common', () => {
    return {      
      callStoredProcedure: jest.fn(),
      convertToNewLine: jest.fn()      
    }
})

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

jest.mock('../../node_modules/@cp/common/src/services/risk-components', () => {
    return {
        getBussinessImpactRisk: jest.fn(),
        getpercentageoftotalci: jest.fn(),
        getunmitigatedci: jest.fn(),
        getavganticipatedperception: jest.fn(),
        calculateRiskProfileAndPrepareResponse: jest.fn(),
    }
})

const mockContext = {
    roles: ['Project_Editor_Access'],
    userInfoUId: 'myUserId',
}

describe('ProjectRiskController', () => {
    afterEach(() => {
      jest.clearAllMocks()
    })

    const mockResult=[
        [
          {
            ClientUId: '11ECAE4D-FDD3-46C9-8A2E-73671E100CFE',
            ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
            ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
            Name: 'Oracle Digital Connect',
            ProjectDescription: 'testDes11',
            ModifiedOn: '2024-05-15T08:07:54.400Z',
            CreatedOn: '2024-05-07T10:34:17.930Z',
            percentCompleted: 100,
            projectStatus: 'Completed',
            programStatus: 'Completed',
            ciCount: 10
          }
        ]
      ]

    it('success scenario ', async () => {
        const PercentageOfCImockResult = [
          [
            {
              ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
              cicount: 33,
              totalcicount: 33,
              PercentageOfCI: 1
            },
            {
              ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
              cicount: 33,
              totalcicount: 33,
              PercentageOfCI: 1
            }
          ],
          6
        ];
        const unmitigatedChangeImpactsmockResult = [
          [
            {
              ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
              totalcountci: 33,
              CommsNotConnectedCI: 7,
              unmitigatedChangeImpacts: 0.2121
            },
            {
              ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
              totalcountci: 33,
              CommsNotConnectedCI: 7,
              unmitigatedChangeImpacts: 0.2121
            }
          ],
          6
        ];
        callStoredProcedure.mockResolvedValue(mockResult);
        sequelize.query
          .mockResolvedValue(unmitigatedChangeImpactsmockResult)
          .mockResolvedValueOnce(PercentageOfCImockResult)

        getBussinessImpactRisk.mockResolvedValue({
            programLevel: [
              {
                CICount: 33,
                ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
                bussinessimpactriskavg: 4.2727
              }
            ],
            projectLevel: [
              {
                CICount: 33,
                ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
                bussinessimpactriskavg: 4.2727
              }
            ]
        })

        getavganticipatedperception.mockResolvedValue({
            programLevel: [
                {
                    ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
                    OveralPerceptionOfCI: -0.4643
                }
            ],
            projectLevel: [                
                {
                    ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
                    OveralPerceptionOfCI: -0.4643
                },
            ]
        })
        calculateRiskProfileAndPrepareResponse.mockImplementation(
          (Program, programId, _, programClientMap, projectProgramMap, percentageoftotalciObj, BussinessImpactRiskObj, unmitigatedCiObj, avganticipatedperceptionObj, riskProfileResponse) => {
            riskProfileResponse.projectLevel.push({
              "clientId": "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
              "programId": "895D390A-0478-4529-A997-3104AA425848",
              "projectId": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
              "riskProfilevalue": "57.8748",
              "riskProfileLevel": "Medium"
            });
          }
        );
        convertToNewLine.mockResolvedValue('testDes11');
        const result = await getProjectRiskProfile(
          '895D390A-0478-4529-A997-3104AA425848',          
          mockContext
        )
    
        expect(result).toHaveProperty('projects')
      })

      it('success scenario v2', async () => {
        const PercentageOfCImockResult = [
          [
            {
              ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
              cicount: 33,
              totalcicount: 33,
              PercentageOfCI: 1
            },
            {
              ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
              cicount: 33,
              totalcicount: 33,
              PercentageOfCI: 1
            }
          ],
          6
        ];
        const unmitigatedChangeImpactsmockResult = [
          [
            {
              ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
              totalcountci: 33,
              CommsNotConnectedCI: 7,
              unmitigatedChangeImpacts: 0.2121
            },
            {
              ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
              totalcountci: 33,
              CommsNotConnectedCI: 7,
              unmitigatedChangeImpacts: 0.2121
            }
          ],
          6
        ];
        callStoredProcedure.mockResolvedValue(mockResult);
        sequelize.query
          .mockResolvedValue(unmitigatedChangeImpactsmockResult)
          .mockResolvedValueOnce(PercentageOfCImockResult)

        getBussinessImpactRisk.mockResolvedValue({
            programLevel: [
              {
                CICount: 33,
                ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
                bussinessimpactriskavg: 4.2727
              }
            ],
            projectLevel: [
              {
                CICount: 33,
                ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
                bussinessimpactriskavg: 4.2727
              }
            ]
        })

        getavganticipatedperception.mockResolvedValue({
            programLevel: [
                {
                    ProgramUId: '895D390A-0478-4529-A997-3104AA425848',
                    OveralPerceptionOfCI: -0.4643
                }
            ],
            projectLevel: [                
                {
                    ProjectUId: '5EE07F9F-EDB2-4F0D-8603-035250871AAD',
                    OveralPerceptionOfCI: -0.4643
                },
            ]
        })
        calculateRiskProfileAndPrepareResponse.mockImplementation(
          (Program, programId, _, programClientMap, projectProgramMap, percentageoftotalciObj, BussinessImpactRiskObj, unmitigatedCiObj, avganticipatedperceptionObj, riskProfileResponse) => {
            riskProfileResponse.projectLevel.push({
              "clientId": "11ECAE4D-FDD3-46C9-8A2E-73671E100CFE",
              "programId": "895D390A-0478-4529-A997-3104AA425848",
              "projectId": "5EE07F9F-EDB2-4F0D-8603-035250871AAD",
              "riskProfilevalue": "57.8748",
              "riskProfileLevel": "Medium"
            });
          }
        );
        convertToNewLine.mockResolvedValue('testDes11');
        const result = await getProjectRiskProfileV2(
          '895D390A-0478-4529-A997-3104AA425848',          
          mockContext
        )
    
        expect(result).toHaveProperty('projects')
      })

      it("Catch Block error handling", async () => {
        callStoredProcedure.mockResolvedValue(()=>{
            throw new Error
        });
        await expect(getProjectRiskProfile('895D390A-0478-4529-A997-3104AA425848',mockContext)
        ).rejects.toThrow(Error);
      });

      it("Catch Block error handling v2", async () => {
        callStoredProcedure.mockResolvedValue(()=>{
            throw new Error
        });
        await expect(getProjectRiskProfileV2('895D390A-0478-4529-A997-3104AA425848',mockContext)
        ).rejects.toThrow(Error);
      });
})