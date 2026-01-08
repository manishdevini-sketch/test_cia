const {
    getStakeholderDownloadData,
    templateExport,
    templateExportV2,
} = require('../../controller/StakeholderDownloadController')
const {
    API_ROLES,
    CustomError,
    DataNotFound,
    InternalError,
} = require('@cp/common')
const { getBlockBlobClient } = require('../../utils/blob-client')
const XlsxPopulate = require('xlsx-populate')
const sequelize = require('../../config/database')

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

jest.mock('xlsx-populate')
jest.mock('../../utils/blob-client', () => ({
    getBlockBlobClient: jest.fn(),
    streamToBuffer: jest
        .fn()
        .mockResolvedValue(
            '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>'
        ),
}))

jest.mock('../../config/mssqldatabase', () => ({
    executeQuery: jest.fn(),
}));

const mockContext = {
    roles: [API_ROLES.SuperAdmin],
    userInfoUId: 'myUserId',
}


describe('StakeholderDownloadController', () => {
describe('getStakeholderDownloadData', () => {
    afterEach(() => {
        jest.clearAllMocks()
    })

    const mockCiResult = [
        [
            {
                level04TableJSON:
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]',
            },
        ],
    ]

    it('success scenario with level PROGRAM', async () => {
        sequelize.query.mockResolvedValue(mockCiResult)
        const result = await getStakeholderDownloadData(
            '91455f40-9b26-4705-a189-0218e6051730',
            'PROGRAM',
            'myUserId',
            mockContext
        )
        expect(result).not.toHaveLength(0)
        expect(result[0]).toHaveProperty('Level04ID')
    })

    it('success scenario with level PROJECT', async () => {
        sequelize.query.mockResolvedValue(mockCiResult)
        const result = await getStakeholderDownloadData(
            '91455f40-9b26-4705-a189-0218e6051730',
            'PROJECT',
            'myUserId',
            mockContext
        )
        expect(result).not.toHaveLength(0)
        expect(result[0]).toHaveProperty('Level04ID')
    })

    it('Error retrieving program data from DB', async () => {
        sequelize.query.mockRejectedValue({
            error: 'Error retrieving program data from DB',
        })
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROGRAM',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(InternalError)
    })

    it('Error retrieving project data from DB', async () => {
        sequelize.query.mockRejectedValue({
            error: 'Error retrieving project data from DB',
        })
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECT',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(InternalError)
    })

    it('Error retrieving - incorrect Level', async () => {
        sequelize.query.mockRejectedValue({
            error: 'Error retrieving project data from DB',
        })
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECTS',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(DataNotFound)
    })

    it('No data for given Id', async () => {
        sequelize.query.mockResolvedValue([
            [
                {
                    level04TableJSON: null,
                },
            ],
        ])
        const result = await getStakeholderDownloadData(
            '91455f40-9b26-4705-a189-0218e6051730',
            'PROJECT',
            'myUserId',
            mockContext
        )
        expect(result).toEqual(null)
    })

    it('Internal error handling', async () => {
        sequelize.query.mockResolvedValue([[{ ErrorMessage: 'Failed' }]])
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECT',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(InternalError)
    })

    it('Internal error handlin - condition 1 null', async () => {
        sequelize.query.mockResolvedValue([[]])
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECT',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(DataNotFound)
    })

    it('Internal error handlin - condition 2 null', async () => {
        sequelize.query.mockResolvedValue([])
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECT',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(DataNotFound)
    })

    it('ID not exist, error handling', async () => {
        sequelize.query.mockResolvedValue([[]])
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECT',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(DataNotFound)
    })

    it('Catch Block error handling', async () => {
        sequelize.query.mockResolvedValue(() => {
            throw new Error()
        })
        await expect(
            getStakeholderDownloadData(
                'BFB0E522-BDD3-4264-B9B5-0E031D43A31B',
                'PROJECT',
                'myUserId',
                mockContext
            )
        ).rejects.toThrow(Error)
    })
})

describe('templateExport', () => {
    const dataValue = [
        [
            {
                level04TableJSON:
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]',
            },
        ],
    ]

    const mockCiResult = [
        [
            {
                level04TableJSON:
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]',
            },
        ],
    ]

    afterEach(() => {
        jest.clearAllMocks()
    })

    it('success scenario', async () => {
        sequelize.query.mockImplementation((query) => {
            const data = query.split(' ')
            if (data.includes('usp_getlevel04data')) {
                return [
                    [
                        {
                            PersonaName: 'Mittens',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5002+]',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Oven',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: 'TBD',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Dough',
                            Level04UId: '6EEB7DD9-37C9-4F68-8369-0B2839098DBC',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5001+]',
                            Level04PersonaMapUId:
                                '5DA659E5-6F74-40E2-B574-8938B5AB331D',
                        },
                    ],
                ]
            } else if (data.includes('Field,LabelName')) {
                return [
                    { Field: 'Level01', LabelName: 'Level 1' },
                    { Field: 'Level03', LabelName: 'Level 3' },
                    { Field: 'Location2', LabelName: 'Region' },
                    { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
                    { Field: 'Location1', LabelName: 'Country' },
                    { Field: 'Level02', LabelName: 'Level 2' },
                    { Field: 'Location3', LabelName: 'Site' },
                    {
                        Field: 'Level04',
                        LabelName: 'Level 4 (Stakeholder Group)',
                    },
                    { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
                    { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
                ]
            } else if (data.includes('[dbo].[usp_gettemplatemasterdata]')) {
                return [
                    [
                        { WorkStreamName: 'WS' },
                        { locationLevel1: 'Asia' },
                        { locationLevel2: 'India' },
                        { locationLevel3: 'Delhi' },
                        { persona: 'AD' },
                        { projectDependencies: 'NA' },
                        { channels: 'Video' },
                        { contentType: 'Audio' },
                        { changeImpacts: 'CI1' },
                        { businessProcessLevel1: 'BD' },
                        { businessProcessLevel2: 'FG' },
                        { level1: 'ACC' },
                        { level2: 'CS' },
                        { languages: 'English' },
                        { level04Location1: 'Asia' },
                        { level3List: 'BH' },
                        { level4locationLevel2: 'India' },
                        { level4locationLevel3: 'Delhi' },
                    ],
                ]
            } else {
                return mockCiResult
            }
        })

        getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest
                .fn()
                .mockResolvedValue(
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]'
                ),
        })

        XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
            sheet: jest.fn(() => ({
                range: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value'
                    }),
                })),
                cell: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value'
                    }),
                })),
                row: jest.fn(() => ({
                    cell: jest.fn(() => ({
                        value: jest.fn(() => {
                            return 'Mocked Cell Value'
                        }),
                    })),
                })),
            })),
        })

        let clientId = '91455f40-9b26-4705-a189-0218e6051730'
        let id = '91455f40-9b26-4705-a189-0218e6051730'
        let userInfoUId = '91455f40-9b26-4705-a189-0218e6051730'
        let projectName = 'TestProject'
        const result = await templateExport(
            { clientId, id, userInfoUId, projectName },
            mockContext
        )
        expect(result).toBeInstanceOf(Object)
    })

    it('Negative scenario', async () => {
        sequelize.query.mockImplementation((query) => {
            const data = query.split(' ')
            if (data.includes('usp_getlevel04data')) {
                return [
                    [
                        {
                            PersonaName: 'Mittens',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5002+]',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Oven',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: 'TBD',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Dough',
                            Level04UId: '6EEB7DD9-37C9-4F68-8369-0B2839098DBC',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5001+]',
                            Level04PersonaMapUId:
                                '5DA659E5-6F74-40E2-B574-8938B5AB331D',
                        },
                    ],
                ]
            } else if (data.includes('Field,LabelName')) {
                return [
                    { Field: 'Level01', LabelName: 'Level 1' },
                    { Field: 'Level03', LabelName: 'Level 3' },
                    { Field: 'Location2', LabelName: 'Region' },
                    { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
                    { Field: 'Location1', LabelName: 'Country' },
                    { Field: 'Level02', LabelName: 'Level 2' },
                    { Field: 'Location3', LabelName: 'Site' },
                    {
                        Field: 'Level04',
                        LabelName: 'Level 4 (Stakeholder Group)',
                    },
                    { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
                    { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
                ]
            } else {
                return [[]]
            }
        })
        getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest
                .fn()
                .mockResolvedValue(
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]'
                ),
        })

        XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
            sheet: jest.fn(() => ({
                range: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value'
                    }),
                })),
                cell: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value'
                    }),
                })),
                row: jest.fn(() => ({
                    cell: jest.fn(() => ({
                        value: jest.fn(() => {
                            return 'Mocked Cell Value'
                        }),
                    })),
                })),
            })),
        })

        let clientId = '91455f40-9b26-4705-a189-0218e6051730'
        let id = '91455f40-9b26-4705-a189-0218e6051730'
        let userInfoUId = '91455f40-9b26-4705-a189-0218e6051730'
        let projectName = 'TestProject'
        await expect(
            templateExport(
                { clientId, id, userInfoUId, projectName },
                mockContext
            )
        ).rejects.toThrow(CustomError)
    })
})

describe('templateExportV2', () => {
    const dataValue = [
        [
            {
                level04TableJSON:
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]',
            },
        ],
    ]

    const mockCiResult = [
        [
            {
                level04TableJSON:
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]',
            },
        ],
    ]

    beforeEach(() => {
        jest.clearAllMocks();
    
        // Mock the executeQuery method to return the expected data
        require('../../config/mssqldatabase').executeQuery.mockResolvedValue([
            { LowestLocation: 1 }, // Mocked response for LowestLocation query
        ]);
    
        jest.spyOn(sequelize, 'query').mockImplementation((query) => {
            if (query.includes('usp_getlevel04data_template')) {
                return [
                    [
                        {
                            level04TableJSON: JSON.stringify([
                                { level04UId: 'mockLevel04UId1', name: 'Mock Name 1' },
                                { level04UId: 'mockLevel04UId2', name: 'Mock Name 2' },
                            ]),
                        },
                    ],
                ];
            } else if (query.includes('usp_getlevel04dataLocationUID')) {
                return [
                    [
                        {
                            level04TableJSON: JSON.stringify([
                                { level04UId: 'mockLevel04UId1', SHGLocjson: 'Mock Location 1' },
                                { level04UId: 'mockLevel04UId2', SHGLocjson: 'Mock Location 2' },
                            ]),
                        },
                    ],
                ];
            }
            return [[]];
        });
    });

    afterEach(() => {
        jest.clearAllMocks()
    })

    it('success scenario', async () => {
        sequelize.query.mockImplementation((query) => {
            const data = query.split(' ')
            if (data.includes('usp_getlevel04data')) {
                return [
                    [
                        {
                            PersonaName: 'Mittens',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5002+]',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Oven',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: 'TBD',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Dough',
                            Level04UId: '6EEB7DD9-37C9-4F68-8369-0B2839098DBC',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5001+]',
                            Level04PersonaMapUId:
                                '5DA659E5-6F74-40E2-B574-8938B5AB331D',
                        },
                    ],
                ]
            } else if (data.includes('Field,LabelName')) {
                return [
                    { Field: 'Level01', LabelName: 'Level 1' },
                    { Field: 'Level03', LabelName: 'Level 3' },
                    { Field: 'Location2', LabelName: 'Region' },
                    { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
                    { Field: 'Location1', LabelName: 'Country' },
                    { Field: 'Level02', LabelName: 'Level 2' },
                    { Field: 'Location3', LabelName: 'Site' },
                    {
                        Field: 'Level04',
                        LabelName: 'Level 4 (Stakeholder Group)',
                    },
                    { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
                    { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
                ]
            } else if (data.includes('[dbo].[usp_gettemplatemasterdata]')) {
                return [
                    [
                        { WorkStreamName: 'WS' },
                        { locationLevel1: 'Asia' },
                        { locationLevel2: 'India' },
                        { locationLevel3: 'Delhi' },
                        { persona: 'AD' },
                        { projectDependencies: 'NA' },
                        { channels: 'Video' },
                        { contentType: 'Audio' },
                        { changeImpacts: 'CI1' },
                        { businessProcessLevel1: 'BD' },
                        { businessProcessLevel2: 'FG' },
                        { level1: 'ACC' },
                        { level2: 'CS' },
                        { languages: 'English' },
                        { level04Location1: 'Asia' },
                        { level3List: 'BH' },
                        { level4locationLevel2: 'India' },
                        { level4locationLevel3: 'Delhi' },
                    ],
                ]
            } else {
                return mockCiResult
            }
        })

        getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest
                .fn()
                .mockResolvedValue(
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]'
                ),
        })

        XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
            sheet: jest.fn(() => ({
                range: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value';
                    }),
                })),
                cell: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value';
                    }),
                    style: jest.fn(() => {
                        return 'Mocked Style'; // Mock the style method
                    }),
                })),
                row: jest.fn(() => ({
                    cell: jest.fn(() => ({
                        value: jest.fn(() => {
                            return 'Mocked Cell Value';
                        }),
                    })),
                })),
            })),
        });

        let clientId = '91455f40-9b26-4705-a189-0218e6051730'
        let id = '91455f40-9b26-4705-a189-0218e6051730'
        let userInfoUId = '91455f40-9b26-4705-a189-0218e6051730'
        let projectName = 'TestProject'
        const result = await templateExportV2(
            { clientId, id, userInfoUId, projectName },
            mockContext
        )
        expect(result).toBeInstanceOf(Object)
    })

    it('Negative scenario', async () => {
        sequelize.query.mockImplementation((query) => {
            const data = query.split(' ')
            if (data.includes('usp_getlevel04data')) {
                return [
                    [
                        {
                            PersonaName: 'Mittens',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5002+]',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Oven',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: 'TBD',
                            Level04PersonaMapUId:
                                'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                        {
                            PersonaName: 'Dough',
                            Level04UId: '6EEB7DD9-37C9-4F68-8369-0B2839098DBC',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5001+]',
                            Level04PersonaMapUId:
                                '5DA659E5-6F74-40E2-B574-8938B5AB331D',
                        },
                    ],
                ]
            } else if (data.includes('Field,LabelName')) {
                return [
                    { Field: 'Level01', LabelName: 'Level 1' },
                    { Field: 'Level03', LabelName: 'Level 3' },
                    { Field: 'Location2', LabelName: 'Region' },
                    { Field: 'ProcessLevel3', LabelName: 'Process Order3' },
                    { Field: 'Location1', LabelName: 'Country' },
                    { Field: 'Level02', LabelName: 'Level 2' },
                    { Field: 'Location3', LabelName: 'Site' },
                    {
                        Field: 'Level04',
                        LabelName: 'Level 4 (Stakeholder Group)',
                    },
                    { Field: 'ProcessLevel2', LabelName: 'Process Order2' },
                    { Field: 'ProcessLevel1', LabelName: 'Process Order1' },
                ]
            } else {
                return [[]]
            }
        })
        getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest
                .fn()
                .mockResolvedValue(
                    '[{"Level04ID":"08FA815A-7114-4284-ACEB-FCE2A88FB121","Name":"CI00040","GroupDescription":"This","MotivationsDesc":"And ","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"2C355E4B-AC10-4385-BB25-FA2109109C4D","Name":"CI00044","GroupDescription":"is","MotivationsDesc":"This","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Low","Involvement":"Low"},{"Level04ID":"A5E25E73-2DBB-4FDB-A5E1-513899DBE2BC","Name":"CI00042","GroupDescription":"example","MotivationsDesc":"is a","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"Medium","Involvement":"Medium"},{"Level04ID":"46A93448-FB0C-4797-9526-3D13492A84AA","Name":"CI00041","GroupDescription":"valid","MotivationsDesc":"valid","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"},{"Level04ID":"1509AEE5-95EB-41C2-8B51-23420ECE4380","Name":"CI00043","GroupDescription":"description","MotivationsDesc":"motivation","ConcernsDesc":"ConcernsDesc","location1":null,"location2":null,"location3":null,"TGPSLink":"","TGPSMapZone":null,"EstimateNoOfEmployees":"TBD","ProjectUId":null,"Personas":null,"Level03":"test","InfluenceLevel":"High","Involvement":"High"}]'
                ),
        })

        XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
            sheet: jest.fn(() => ({
                range: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value'
                    }),
                })),
                cell: jest.fn(() => ({
                    value: jest.fn(() => {
                        return 'Mocked Cell Value'
                    }),
                })),
                row: jest.fn(() => ({
                    cell: jest.fn(() => ({
                        value: jest.fn(() => {
                            return 'Mocked Cell Value'
                        }),
                    })),
                })),
            })),
        })

        let clientId = '91455f40-9b26-4705-a189-0218e6051730'
        let id = '91455f40-9b26-4705-a189-0218e6051730'
        let userInfoUId = '91455f40-9b26-4705-a189-0218e6051730'
        let projectName = 'TestProject'
        await expect(
            templateExportV2(
                { clientId, id, userInfoUId, projectName },
                mockContext
            )
        ).rejects.toThrow(CustomError)
    })




    it('should handle when no persona data is returned', async () => {
        sequelize.query.mockImplementation((query) => {
          if (query.includes('usp_getlevel04data')) {
            return [[]]; // No persona data
          }
          return mockCiResult;
        });
      
        await expect(templateExportV2({ clientId, id, userInfoUId, projectName }, mockContext))
          .rejects.toThrow(CustomError); // or handle gracefully if it's fallback logic
      });

      it('should throw an error when blob download fails', async () => {
        getBlockBlobClient.mockReturnValue({
          getContainerClient: jest.fn().mockReturnThis(),
          getBlockBlobClient: jest.fn().mockReturnThis(),
          downloadToBuffer: jest.fn().mockRejectedValue(new Error('Blob fetch failed')),
        });
      
        await expect(templateExportV2({ clientId, id, userInfoUId, projectName }, mockContext))
          .rejects.toThrow('Blob fetch failed');
      });

      
      it('should handle empty field-label map gracefully', async () => {
        sharedSequelizeQueryMock(true, false); 
      
        const result = await templateExportV2({ clientId, id, userInfoUId, projectName }, mockContext);
        expect(result).toBeDefined(); 
      });
      
      
      
})



describe('templateExportV2', () => {
    let clientId;
    let id;
    let userInfoUId;
    let projectName;

    const dataValue = [
        [
            {
                level04TableJSON: JSON.stringify([
                    {
                        Level04ID: '08FA815A-7114-4284-ACEB-FCE2A88FB121',
                        Name: 'CI00040',
                        GroupDescription: 'This',
                        MotivationsDesc: 'And ',
                        ConcernsDesc: 'ConcernsDesc',
                        location1: null,
                        location2: null,
                        location3: null,
                        TGPSLink: '',
                        TGPSMapZone: null,
                        EstimateNoOfEmployees: 'TBD',
                        ProjectUId: null,
                        Personas: null,
                        Level03: 'test',
                        InfluenceLevel: 'Low',
                        Involvement: 'Low',
                    },
                ]),
            },
        ],
    ];

    const mockCiResult = [
        [
            {
                level04TableJSON: JSON.stringify([
                    {
                        Level04ID: '08FA815A-7114-4284-ACEB-FCE2A88FB121',
                        Name: 'CI00040',
                        GroupDescription: 'This',
                        MotivationsDesc: 'And ',
                        ConcernsDesc: 'ConcernsDesc',
                        location1: null,
                        location2: null,
                        location3: null,
                        TGPSLink: '',
                        TGPSMapZone: null,
                        EstimateNoOfEmployees: 'TBD',
                        ProjectUId: null,
                        Personas: null,
                        Level03: 'test',
                        InfluenceLevel: 'Low',
                        Involvement: 'Low',
                    },
                ]),
            },
        ],
    ];

    beforeEach(() => {
        jest.clearAllMocks();

        clientId = '91455f40-9b26-4705-a189-0218e6051730';
        id = '91455f40-9b26-4705-a189-0218e6051730';
        userInfoUId = '91455f40-9b26-4705-a189-0218e6051730';
        projectName = 'TestProject';

        require('../../config/mssqldatabase').executeQuery.mockResolvedValue([
            { LowestLocation: 1 },
        ]);

        jest.spyOn(sequelize, 'query').mockImplementation((query) => {
            if (query.includes('usp_getlevel04data_template')) {
                return [
                    [
                        {
                            level04TableJSON: JSON.stringify([
                                { level04UId: 'mockLevel04UId1', name: 'Mock Name 1' },
                                { level04UId: 'mockLevel04UId2', name: 'Mock Name 2' },
                            ]),
                        },
                    ],
                ];
            } else if (query.includes('usp_getlevel04dataLocationUID')) {
                return [
                    [
                        {
                            level04TableJSON: JSON.stringify([
                                { level04UId: 'mockLevel04UId1', SHGLocjson: 'Mock Location 1' },
                                { level04UId: 'mockLevel04UId2', SHGLocjson: 'Mock Location 2' },
                            ]),
                        },
                    ],
                ];
            }
            return [[]];
        });

        getBlockBlobClient.mockReturnValue({
            getContainerClient: jest.fn().mockReturnThis(),
            getBlockBlobClient: jest.fn().mockReturnThis(),
            downloadToBuffer: jest.fn().mockResolvedValue(JSON.stringify(dataValue[0][0])),
        });

        XlsxPopulate.fromDataAsync.mockResolvedValue({
            outputAsync: jest.fn().mockResolvedValue(Buffer.from(dataValue)),
            sheet: jest.fn(() => ({
                range: jest.fn(() => ({
                    value: jest.fn(() => 'Mocked Cell Value'),
                })),
                cell: jest.fn(() => ({
                    value: jest.fn(() => 'Mocked Cell Value'),
                    style: jest.fn(() => 'Mocked Style'),
                })),
                row: jest.fn(() => ({
                    cell: jest.fn(() => ({
                        value: jest.fn(() => 'Mocked Cell Value'),
                    })),
                })),
            })),
        });
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    it('should succeed and return an object', async () => {
        sequelize.query.mockImplementation((query) => {
            if (query.includes('usp_getlevel04data')) {
                return [
                    [
                        {
                            PersonaName: 'Mittens',
                            Level04UId: 'ABF8E074-71F6-46F4-8CEB-00133F4734C3',
                            InfluenceLevel: '3',
                            score: '3.238095',
                            EstimateNoOfEmployees: '[5002+]',
                            Level04PersonaMapUId: 'EE0C623C-281F-4004-B58D-12823EF18FFE',
                        },
                    ],
                ];
            }
            return mockCiResult;
        });

        const result = await templateExportV2({ clientId, id, userInfoUId, projectName }, mockContext);
        expect(result).toBeInstanceOf(Object);
    });

    it('should handle when no persona data is returned', async () => {
        sequelize.query.mockImplementation((query) => {
            if (query.includes('usp_getlevel04data')) {
                return [[{ level04TableJSON: undefined }]]; 
              }
              
            return mockCiResult;
        });

        await expect(
            templateExportV2({ clientId, id, userInfoUId, projectName }, mockContext)
        ).rejects.toThrowError(new Error('Missing Labels!'));
    });

    it('should throw if required query fails or returns unexpected structure', async () => {
        sequelize.query.mockImplementation(() => {
            throw new Error('Unexpected DB error');
        });

        await expect(
            templateExportV2({ clientId, id, userInfoUId, projectName }, mockContext)
        ).rejects.toThrow('Unexpected DB error');
    });
});


})
