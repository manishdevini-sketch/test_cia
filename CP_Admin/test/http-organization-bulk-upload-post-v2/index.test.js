const { InternalError, CustomError, HttpStatusCodes} = require('@cp/common')
const {
  organizationBulkUploadData,
} = require('../../controller/OrganizationController_v2')
const azureController = require('../../http-organization-bulk-upload-post-v2/index')

jest.mock('../../controller/OrganizationController_v2', () => ({
  organizationBulkUploadData: jest.fn(),
}))

jest.mock('../../config/database', () => require('../../config/mockSequelize'))

jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
    ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common', () => ({
  ...jest.requireActual('@cp/common'),
  routeGuard: jest.fn(() => jest.fn()),
  clientRecordGuard: jest.fn(() => jest.fn()),
  readGuard: jest.fn(() => jest.fn()),
  writeGuard: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProgramUId: jest.fn(() => jest.fn()),
  retrieveClientUIdFromProjectUId: jest.fn(() => jest.fn()),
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

describe('Test Case for http-organization-bulk-upload-post-v2 Download GET Azure Func', () => {
  let context
  let req

  beforeEach(() => {
    context = {
      log: jest.fn(),
      done: jest.fn(),
      res: { status: {}, body: {} },
      bindingData: {},
      req: { params: {}, query: {} },
      userInfoUId: 'c2db8f5b-b3b4-4e5e-90e1-17cc99b6c736',
    }
    req = {
      body: {
        fileName: 'abc.csv',
        clientId: '90D4EFAE-4CED-4EA0-84FD-568514A374A2',
      },
    }
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('Success Scenario', async () => {
    const success = true
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 2,
      totalFailedInserted: 0,
      errorFileName: null,
    }
    organizationBulkUploadData.mockResolvedValue({ success, ...data })
    // req.body.fileName = 'abc.csv'
    // req.body.clientId = '90D4EFAE-4CED-4EA0-84FD-568514A374A2'
    await azureController(context, req)

    expect(organizationBulkUploadData).toHaveBeenCalledWith(
      req.body.fileName,
      req.body.clientId,
      context.userInfoUId
    )
    expect(context.res.status).toEqual(200)
    expect(context.res.body).toEqual({
      success,
      data,
    })
  })

  it('Invaild data in CSV', async () => {
    const success = false
    const data = {
      totalRecordToBeInserted: 2,
      totalRecordInserted: 0,
      totalFailedInserted: 2,
      errorFileName: 'error-file.xlsm',
    }
    organizationBulkUploadData.mockResolvedValue({ success, ...data })

    await azureController(context, req)

    expect(organizationBulkUploadData).toHaveBeenCalledWith(
      req.body.fileName,
      req.body.clientId,
      context.userInfoUId
    )
    expect(context.res.status).toEqual(422)
    expect(context.res.body).toEqual({
      success,
      data,
    })
  })

  it('Schema Error scenario', async () => {
    req.body.fileName = 'abc'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Schema Error Uknown param', async () => {
    req.body = { ...req.body, a: 1 }
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invaild file name', async () => {
    req.body.fileName = 1
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Invaild FileType', async () => {
    req.body.fileName = 'abc.txt'
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

  it('Data not found Error Handling', async () => {
    organizationBulkUploadData.mockImplementation(() => {
      const error = new Error('File not found')
      error.statusCode = 404
      throw error
    })
    expect(azureController(context, req)).rejects.toThrow(CustomError)
  })

 
  it('file size >10 MB error', async () => {
    organizationBulkUploadData.mockRejectedValue({ status: HttpStatusCodes.UNPROCESSABLE_ENTITY, body: {
      error: "File size exceeds 10 MB"
    } })
    await expect(azureController(context, req)).rejects.toThrow(CustomError)
  })
  

  it('Catch Block Error Handling', async () => {
    organizationBulkUploadData.mockRejectedValue(
      new Error('Internal Error Occured')
    )
    expect(azureController(context, req)).rejects.toThrow(InternalError)
  })

  
  it('file name null', async () => {
    req.body.fileName = null;
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })
  it('file name format wrong', async () => {
    req.body.fileName = "abc.txt";
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })
  it('clientid null', async () => {
    req.body.fileName = "abc.csv";
    req.body.clientId = null;
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })


  it('file name required', async () => {    
    delete req.body.fileName;
    await expect(azureController(context, req)).rejects.toThrowError(
      CustomError
    )
  })
})
