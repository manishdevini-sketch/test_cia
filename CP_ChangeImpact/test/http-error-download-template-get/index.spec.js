const {
    BadRequestError,
    CustomError,
    DataNotFound,
    ForbiddenError,
    InternalError,
    InvalidParamError,
} = require('@cp/common')
const changeImpactErrorFiledownloadController = require('../../controller/ChangeImpactErrorFiledownloadController')
const { context: defaultContext } = require('../defaults')
const handler = require('../../http-error-download-template-get')
const { contentTypeFile } = require('../../http-error-download-template-get/index.js');
jest.mock('../../controller/ChangeImpactErrorFiledownloadController', () => ({
    ...jest.requireActual('../../controller/ChangeImpactErrorFiledownloadController'),
    templateExport: jest.fn(),
    insertBulkDownloadHistory: jest.fn(),
    getChangeImpactsData: jest.fn(),
}))

jest.mock('../../config/mssqldatabase', () => ({
    executeQuery: jest.fn(),
}));

const mssqlDB = require('../../config/mssqldatabase');

jest.mock('../../config/database', () => require('../mock-sequelize.js'))

jest.mock('../../config/mockSequelize', () => {
    const originalModule = jest.requireActual('../mock-sequelize');
    return {
        ...originalModule,
        query: jest.fn(),
        QueryTypes: {
            RAW: 'raw'
        }
    };
});
const sequelize = require("../mock-sequelize.js")

jest.mock('@cp/common', () => ({
    ...jest.requireActual('@cp/common'),
    auth: jest.fn((ctx) => {
        ctx.email = 'johndoe@cmp.com'
    }),
    routeGuard: jest.fn(() => jest.fn()),
    clientRecordGuard: jest.fn((ctx) => {
        ctx.fileProcessingDetailUId = 'E395AE89-1080-4DF4-8E33-FA15E633B996'
        return ctx
    }),
    readGuard: jest.fn((props) => {
        props.getIds({}, { query: { fileProcessingDetailUId: '' } })
        return jest.fn()
    }),
    writeGuard: jest.fn(() => jest.fn()),
    retrieveClientUIdFromProgramUId: jest.fn(),
    retrieveClientUIdFromProjectUId: jest.fn(),
    middleware: jest
        .fn()
        .mockImplementation((middlewares, handler) => async (context, req) => {
            for (const middleware of middlewares) {
                await middleware(context, req)
            }
            await handler(context, req)
        }),
    AzureBlobService: jest.fn(),
}))

jest.mock('@senacor/azure-function-middleware', () => ({
    ...jest.requireActual('@senacor/azure-function-middleware'),
    __esModule: true,
    requestValidation: jest
        .fn()
        .mockImplementation((schema, options) => async (context, req) => {
            const { error } = schema.validate(req.query)
            if (error) {
                options.transformErrorMessage(error.message)
            }
            if (options && options.extractValidationContentFromRequest) {
                options.extractValidationContentFromRequest(context, req)
            }
        }),
}))

describe('Test Case for http-error-download-template-get Azure Func', () => {
    let context
    let req

    beforeEach(() => {
        req = {
            query: {
                fileProcessingDetailUId: 'E395AE89-1080-4DF4-8E33-FA15E633B996'
            },
        }
        context = {
            ...defaultContext,
            req,
            res: {},
        }
    })

    afterEach(() => {
        jest.clearAllMocks()
    })

    it('should set response headers when buffer is passed and queryType is EXCEL', async () => {
        const ctx = {
            req: {
                query: {
                    fileProcessingDetailUId: 'E395AE89-1080-4DF4-8E33-FA15E633B996'
                },
                projectName: 'projectName'
            },
            res: {
                body: Buffer.from('504b03040a0000000800000021ec513116c6140200005a0b0000130000005b436f6e74656e745f54797065735d2e786d6ccd...', 'hex'),
                headers: {
                    'Content-Type': 'application/vnd.ms-excel',
                    'Content-Disposition': `attachment; filename=ChangeImpacts_projectName`
                },
            },
        };

        await contentTypeFile(ctx);
        expect(ctx.res.headers['Content-Type']).toBe('application/vnd.ms-excel');
        expect(ctx.res.headers['Content-Disposition']).toContain('ChangeImpacts_projectName');
    });

    it('Success Scenario', async () => {
        jest
            .spyOn(changeImpactErrorFiledownloadController, 'templateExport')
            .mockResolvedValue({ fileBuffer: '' })
        jest
            .spyOn(changeImpactErrorFiledownloadController, 'insertBulkDownloadHistory')
            .mockResolvedValue({})
        mssqlDB.executeQuery
        .mockResolvedValueOnce([{ ProjectUId: 'project-uid', ClientUId: 'client-uid' }])
        .mockResolvedValueOnce([{ name: 'projectName' }]);
        await handler(context, req)
        expect(context.res).toHaveProperty('body')
        expect(context.res.body).toEqual('')
    })

    it('should throw invalid param error', async () => {
        req.query = { fileProcessingDetailUId: 1 }
        await expect(handler(context, req)).rejects.toThrow(InvalidParamError)
    })

    it('should throw Bad Request error', async () => {
        req.query = {}
        await expect(handler(context, req)).rejects.toThrow(BadRequestError)
    })

    it('Error Scenario- data not found', async () => {
        jest
            .spyOn(changeImpactErrorFiledownloadController, 'templateExport')
            .mockImplementation(() => {
                throw new CustomError('Error while performing update in DB', 404, {
                    status: false,
                    error: 'Error while performing update in DB',
                })
            })
        mssqlDB.executeQuery.mockResolvedValueOnce([]);
        await expect(handler(context, req)).rejects.toThrow(DataNotFound)
    })

    it('Error Scenario- forbidden', async () => {
        jest
            .spyOn(changeImpactErrorFiledownloadController, 'templateExport')
            .mockImplementation(() => {
                throw new CustomError('Error while performing update in DB', 403, {
                    status: false,
                    error: 'Error while performing update in DB',
                })
            })
        mssqlDB.executeQuery
        .mockResolvedValueOnce([{ ProjectUId: 'project-uid', ClientUId: 'different-client-uid' }])
        .mockResolvedValueOnce([{ name: 'projectName' }]); // Mock for projectName
        await expect(handler(context, req)).rejects.toThrow(ForbiddenError)
    })

    it('Error Scenario- custom error', async () => {
        jest
            .spyOn(changeImpactErrorFiledownloadController, 'templateExport')
            .mockImplementation(() => {
                throw new CustomError('Error while performing update in DB', 422, {
                    status: false,
                    error: 'Error while performing update in DB',
                })
            })
        mssqlDB.executeQuery
        .mockResolvedValueOnce([{ ProjectUId: 'project-uid', ClientUId: 'client-uid' }])
        .mockResolvedValueOnce([{ name: 'projectName' }]);
        await expect(handler(context, req)).rejects.toThrow(CustomError)
    })

    it('Error Scenario- internal error', async () => {
        jest
            .spyOn(changeImpactErrorFiledownloadController, 'templateExport')
            .mockImplementation(() => {
                throw new CustomError('Error while performing update in DB', 400, {
                    status: false,
                    error: 'Error while performing update in DB',
                })
            })
        mssqlDB.executeQuery
        .mockResolvedValueOnce([{ ProjectUId: 'project-uid', ClientUId: 'client-uid' }])
        .mockResolvedValueOnce([{ name: 'projectName' }]);
        await expect(handler(context, req)).rejects.toThrow(InternalError)
    })
})
