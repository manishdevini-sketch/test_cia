const { CustomError, HttpStatusCodes, InternalError } = require('@cp/common')
const {
  bulkUploadDataV3,
} = require('../../controller/StakeholderUploadController')
const azureController = require('../../http-bulk-upload-post-v3')
const {
  invalidateCITableCache,
} = require('../../utils/invalidate-ci-table-cache')

jest.mock('../../controller/StakeholderUploadController', () => ({
  bulkUploadDataV3: jest.fn(),
}))

jest.mock('../../utils/invalidate-ci-table-cache', () => ({
  invalidateCITableCache: jest.fn().mockResolvedValue(true), // Mock invalidateSHTableCache as a resolved promise
}))

jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
      SELECT: 'select',
    },
    define: jest.fn(),
  }
})

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  auth: jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  }),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn((guardFunction) => guardFunction),
  readGuard: jest.fn(() => jest.fn()),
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
}))

jest.mock('@senacor/azure-function-middleware', () => ({
  requestValidation: jest
    .fn()
    .mockImplementation((schema, options) => async (context, req) => {
      const { error } = schema.validate(req.body)
      if (error) {
        options.transformErrorMessage(error.message)
      }
      if (options && options.extractValidationContentFromRequest) {
        options.extractValidationContentFromRequest(context, req)
      }
    }),
}))

describe('http-bulk-upload-post-v3', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      userInfoUId: '035b703d-2e7e-4b69-89cc-545382177666',
      res: {},
    }
    req = {
      body: {
        fileName: 'abc.csv',
        clientId: '035b703d-2e7e-4b69-89cc-545382177666',
        projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        fileProcessingDetailId: '0242141D-8ADD-4A9C-BAB9-0C9CAA807103',
      },
    }
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    const success = true
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 2,
      totalFailedInserted: 0,
      errorFileName: null,
      clientId: '035b703d-2e7e-4b69-89cc-545382177666',
      projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      fileProcessingDetailId: '0242141D-8ADD-4A9C-BAB9-0C9CAA807103',
    }

    bulkUploadDataV3.mockResolvedValue({ success, ...data })

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.OK)
    expect(context.res.body).toEqual({ success, data })
    expect(invalidateCITableCache).toHaveBeenCalledWith(
      context,
      req.body.projectId
    )
  })

  it('failure scenario', async () => {
    const success = false
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 0,
      totalFailedInserted: 2,
      errorFileName: null,
      clientId: '035b703d-2e7e-4b69-89cc-545382177666',
      projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      fileProcessingDetailId: '0242141D-8ADD-4A9C-BAB9-0C9CAA807103',
    }
    bulkUploadDataV3.mockResolvedValue({ success, ...data })

    await azureController(context, req)
    expect(context.res.status).toEqual(HttpStatusCodes.UNPROCESSABLE_ENTITY)
    expect(context.res.body).toEqual({ success, data })
  })

  it('file not found error', async () => {
    bulkUploadDataV3.mockRejectedValue({
      statusCode: HttpStatusCodes.NOT_FOUND,
    })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('internal server error', async () => {
    bulkUploadDataV3.mockRejectedValue({
      statusCode: HttpStatusCodes.INTERNAL_SERVER_ERROR,
    })
    await expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  it('schema - missing fileName', async () => {
    req.body.fileName = null
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - missing clientId', async () => {
    req.body.clientId = null
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - missing projectId', async () => {
    req.body.projectId = null
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - invalid key', async () => {
    req.body = {
      fileName: 'abc.csv',
      clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      project: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
    }
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('schema - invalid file type', async () => {
    req.body.fileName = 'abc.txt'
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('should throw CustomError when stakeholder does not exist in the project', async () => {
    const mockError = {
      status: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: {
        msg: 'Stakeholder does not exist in the project.',
      },
    }

    bulkUploadDataV3.mockRejectedValue(mockError)

    const context = {}
    const req = {
      body: {
        fileName: 'upload.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    }
    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.error).toEqual(
        'Stakeholder does not exist in the project.'
      )
    }
  })
  it('should throw CustomError with error.body.error on generic 422', async () => {
    const mockError = {
      status: HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: {
        error: 'Invalid CSV format',
      },
    }

    bulkUploadDataV3.mockRejectedValue(mockError)

    const context = {}
    const req = {
      body: {
        fileName: 'upload.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        projectId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
        fileProcessingDetailId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    }

    try {
      await azureController(context, req)
    } catch (error) {
      expect(error.body.error).toEqual('Invalid CSV format')
    }
  })
})
