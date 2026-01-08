const {
    BadRequestError,
    InternalError,
    InvalidParamError,
    CustomError
} = require('@cp/common')
const { getStakeholderDetails } = require('../../services/stakeholder.service')
const {
    removeBackslashes,
    formatNumberWithLeadingZeros,
} = require('../../utils/utlis')
const handler = require('../../http-stakeholder-get')
const { getBearerToken } = require('../../controller/CommonUtilsController')

const {
        getISSAndTGPSResultsV2,
} = require('../../controller/StakeholderController')

jest.mock('../../config/database', () => require('../mock-sequelize'))

jest.mock('../../controller/CommonUtilsController', () => ({
    getBearerToken: jest.fn(),
}))

jest.mock('../../controller/StakeholderController', () => ({
    getISSAndTGPSResultsV2: jest.fn(),
}))
jest.mock('../../services/stakeholder.service', () => ({
    getStakeholderDetails: jest.fn(),
}))

jest.mock('../../utils/utlis', () => ({
    removeBackslashes: jest.fn(),
    formatNumberWithLeadingZeros: jest.fn(),
}))

jest.mock('@cp/common/src/middleware/auth', () =>
    jest.fn((ctx) => {
        ctx.email = 'johndoe@cmp.com'
    })
)

jest.mock('@cp/common', () => ({
    ...jest.requireActual('@cp/common'),
    __esModule: true,
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
        ctx.roles = [
            {
                UserInfoUId: 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A',
                ClientUId: 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B',
            },
        ]
        ctx.userInfoUId = 'QWB0E522-BDD3-4264-B9B5-0E031D43A31A'
        ctx.clientUId = 'ERB0E522-BDD3-4264-B9B5-0E031D43A34B'
        return ctx
    }),
    readGuard: jest.fn(() => jest.fn()),
    writeGuard: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
    middleware: jest
        .fn()
        .mockImplementation((middlewares, handler ) => async (context, req) => {
            for (const middleware of middlewares) {
                await middleware(context, req)
            }
            await handler(context, req)
        }),
}))

jest.mock('@senacor/azure-function-middleware', () => ({
    ...jest.requireActual('@senacor/azure-function-middleware'),
    __esModule: true,
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate({
                id: req.params.id,
            })
            if (error) {
                options.transformErrorMessage(
                    error.details[0].type === 'string.base'
                        ? error.details[0].message
                        : [error]
                )
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req)
            }
        }),
}))

//const context = { res: { body: {} } }
//const req = { params: { id: '87D7D34B-B15B-4A7F-9838-C2B74ED3FEA0' } }
let req, context
beforeEach(() => {
    req = {
        params: {
            id: '26FEDDD5-3B92-469E-BCAD-C5CE58B9CA4F',
        },
    }
    context = {
        res: {},
    }
})
describe('handler test', () => {
    afterEach(() => {
        jest.clearAllMocks()
    })

    it('should handle successful response', async () => {
        const response = [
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

        getStakeholderDetails.mockResolvedValue(response)
        removeBackslashes.mockImplementation((value) => value)
        formatNumberWithLeadingZeros.mockImplementation((value) => value)

        const mockShgMap = new Map([['Other CALs', 'Test', 'Test Stakeholder Group']])

        const mockTgpsMap = new Map([
            [
                '26FEDDD5-3B92-469E-BCAD-C5CE58B9CA4F',
                [
                    'On Track',
                    'https://stg-orgplatform.accenture.com/#/analyze/3507',
                ],
            ],
        ])
        const mockedISSAndTGPSResults = [mockShgMap, mockTgpsMap]
        // Set up the mock implementations for the two calls
        getISSAndTGPSResultsV2.mockResolvedValueOnce(mockedISSAndTGPSResults)
        await handler(context, req)

        expect(context.res.body).toEqual({
            success: true,
            data: {
                level04: {
                    name: 'Test Stakeholder Group',
                    id: '26FEDDD5-3B92-469E-BCAD-C5CE58B9CA4F',
                },
                level04Id: 'SG-001',
                noOfEmployees: 10,
                influence: 'High',
                involvement: 'Medium',
                ciPeople: 8,
                ciProcess: 9,
                ciTechnology: 7,
                level01: [
                    {
                        id: 'BA75DCDF-5EF9-4232-86B2-077F65C41B65',
                        name: 'new sample 111',
                    },
                ],
                level02: [
                    {
                        id: 'E3DD8003-7C25-4E3A-B076-46EAB8DCA219',
                        name: 'new sample 222',
                    },
                ],
                level03: [
                    {
                        id: '230D9D66-4859-4795-BDC8-5908879F48CF',
                        name: 'new sample 333',
                    },
                ],
                personas: [
                    {
                        id: '2BCA86DC-D61E-4FA8-AB49-1A410E4D39EF',
                        name: 'PersonaEs1',
                    },
                    {
                        id: '846E215F-8CBA-4224-9878-B81B7F0B775E',
                        name: 'PersonaES2',
                    },
                ],
                description: 'test1',
                motValueDrivers: 'test2',
                barriers: 'test3',
                location1: [
                    {
                        id: '5062FFCA-2C6B-488E-B0A8-31870E6A9CCE',
                        name: 'Asia',
                    },
                ],
                location2: [
                    {
                        id: '54087685-9EE6-4154-A5F4-C6B7F87F6657',
                        name: 'India',
                    },
                ],
                location3: [
                    {
                        id: '2FA7EEEC-75FA-4995-B458-6289F3CB0C5A',
                        name: 'Delhi',
                    },
                ],
                link: 'https://stg-orgplatform.accenture.com/#/analyze/3507',
                zoneMap: 'On Track',
                teamPerformance: null,
                issLink: null,
                noOfCILinked: null,
                noOfLinkedComms: null,
                workstreams: [
                    {
                        id: 'EFE64132-7DD2-4626-86D4-08B98724A8CB',
                        name: 'Procurement',
                    },
                    {
                        id: '122A7A35-F598-43B1-8B7E-1691106A614F',
                        name: 'HR',
                    },
                    {
                        id: 'E65D8879-7378-4175-9334-64D96FC2B581',
                        name: 'Finance',
                    },
                    {
                        id: '1D6EAF4E-DAE2-400B-9E20-687760BA4037',
                        name: 'Logistics',
                    },
                    {
                        id: '8BB8618F-3076-48FC-B1DF-E1FA0B8B2232',
                        name: 'Supply Chain',
                    },
                ],
            },
        })
    })

    it('should handle successful response - condition if SG Name null', async () => {
        const response = [
            [
                {
                    stakeholderGroupName: 'Test Stakeholder Group',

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

        getStakeholderDetails.mockResolvedValue(response)
        removeBackslashes.mockImplementation((value) => value)
        formatNumberWithLeadingZeros.mockImplementation((value) => value)

        const mockShgMap = new Map([['Other CALs', 'Test']])

        const mockTgpsMap = new Map([
            [
                '26FEDDD5-3B92-469E-BCAD-C5CE58B9CA4F',
                [
                    'On Track',
                    'https://stg-orgplatform.accenture.com/#/analyze/3507',
                ],
            ],
        ])
        const mockedISSAndTGPSResults = [mockShgMap, mockTgpsMap]
        // Set up the mock implementations for the two calls
        getISSAndTGPSResultsV2.mockResolvedValueOnce(mockedISSAndTGPSResults)
        await handler(context, req)

        // expect(getStakeholderDetails).toHaveBeenCalledWith('some-id', context)
        // expect(removeBackslashes).toHaveBeenCalledTimes(3)
        // expect(formatNumberWithLeadingZeros).toHaveBeenCalledWith('001')

        expect(context.res.body).toEqual({
            success: true,
            data: {
                level04: {
                    name: 'Test Stakeholder Group',
                    id: undefined,
                },
                level04Id: 'SG-001',
                noOfEmployees: 10,
                influence: 'High',
                involvement: 'Medium',
                ciPeople: 8,
                ciProcess: 9,
                ciTechnology: 7,
                level01: [
                    {
                        id: 'BA75DCDF-5EF9-4232-86B2-077F65C41B65',
                        name: 'new sample 111',
                    },
                ],
                level02: [
                    {
                        id: 'E3DD8003-7C25-4E3A-B076-46EAB8DCA219',
                        name: 'new sample 222',
                    },
                ],
                level03: [
                    {
                        id: '230D9D66-4859-4795-BDC8-5908879F48CF',
                        name: 'new sample 333',
                    },
                ],
                personas: [
                    {
                        id: '2BCA86DC-D61E-4FA8-AB49-1A410E4D39EF',
                        name: 'PersonaEs1',
                    },
                    {
                        id: '846E215F-8CBA-4224-9878-B81B7F0B775E',
                        name: 'PersonaES2',
                    },
                ],
                description: 'test1',
                motValueDrivers: 'test2',
                barriers: 'test3',
                location1: [
                    {
                        id: '5062FFCA-2C6B-488E-B0A8-31870E6A9CCE',
                        name: 'Asia',
                    },
                ],
                location2: [
                    {
                        id: '54087685-9EE6-4154-A5F4-C6B7F87F6657',
                        name: 'India',
                    },
                ],
                location3: [
                    {
                        id: '2FA7EEEC-75FA-4995-B458-6289F3CB0C5A',
                        name: 'Delhi',
                    },
                ],
                link: null,
                zoneMap: null,
                teamPerformance: null,
                issLink: null,
                noOfCILinked: null,
                noOfLinkedComms: null,
                workstreams: [
                    {
                        id: 'EFE64132-7DD2-4626-86D4-08B98724A8CB',
                        name: 'Procurement',
                    },
                    {
                        id: '122A7A35-F598-43B1-8B7E-1691106A614F',
                        name: 'HR',
                    },
                    {
                        id: 'E65D8879-7378-4175-9334-64D96FC2B581',
                        name: 'Finance',
                    },
                    {
                        id: '1D6EAF4E-DAE2-400B-9E20-687760BA4037',
                        name: 'Logistics',
                    },
                    {
                        id: '8BB8618F-3076-48FC-B1DF-E1FA0B8B2232',
                        name: 'Supply Chain',
                    },
                ],
            },
        })
    })

    it('should throw invalid req error', async () => {
        req.params = {}
        expect(handler(context, req)).rejects.toThrow(BadRequestError)
    })

    it('should throw invalid param error', async () => {
        req.params.id = 1
        expect(handler(context, req)).rejects.toThrow(InvalidParamError)
    })

    it('should handle service error', async () => {
        getStakeholderDetails.mockResolvedValue([[{error :' [{}]'}]])
        expect(handler(context, req)).rejects.toThrow(InternalError)
    })

    it('should handle service error', async () => {
        getStakeholderDetails.mockRejectedValue(new Error())
        expect(handler(context, req)).rejects.toThrow(InternalError)
    })

    it('should handle service CustomError', async () => {
        getStakeholderDetails.mockRejectedValue(new CustomError({status: 500, message: "Failed"} ))
        expect(handler(context, req)).rejects.toThrow(InternalError)
    })
})
