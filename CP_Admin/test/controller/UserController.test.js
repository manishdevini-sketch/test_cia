
const sequelize = require('../../config/database')
const { InternalError } = require('@cp/common')
const XlsxPopulate = require('xlsx-populate')

jest.mock('../../redis', () => ({
  redis: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn()
  }
}))


jest.mock('../../utils/redis-key', () => ({
  userinfoTemplateRedisKey: jest.fn((clientId) => `userinfo_template_${clientId}`)
}))


jest.mock('@cp/common/src/middleware/auth', () =>
  jest.fn((ctx) => {
      ctx.email = 'johndoe@cmp.com'
  })
)

jest.mock('@cp/common/src/logger', () =>
  jest.fn()
)

jest.mock('@cp/common/src/webjobAppInsightLogger', () =>
jest.fn()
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
  logger: jest.fn(),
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
jest.mock('../../config/database', () => {
  const originalModule = jest.requireActual('../../config/mockSequelize')
  return {
    ...originalModule,
    query: jest.fn(),
    QueryTypes: {
      RAW: 'raw',
    },
    define: jest.fn(),
  }
})

jest.mock('xlsx-populate', () => {
  const originalModule = jest.requireActual('xlsx-populate')
  return {
    ...originalModule,
    fromDataAsync: jest.fn(() => ({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })),
  }
})

jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>'
    ),
}))

const { getBlockBlobClient } = require('../../utils/blob-client')

const { bulkUploadData, userTemplateExport, getUserInfoData } = require('../../controller/UserController')
describe('UserController', () => {
  describe('bulkUploadData', () => {
beforeEach(() => {
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      uploadData: jest.fn().mockResolvedValue(),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'First Name,Last Name,Enterprise ID,Email,Access,Role,Status\nDemo,Name,demo.name,demo.name@accenture.com,Create,Enterprise Admin,Active'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_activeordeactivateuser_v1]')) {
        return [
          [
            {
              success: 'success',
              Output_JSON: JSON.stringify([
                { OutputMessage: 'Success!', OutputCode: 1 },
              ]),
            },
          ],
        ]
      } else
        return [
          [
            {
              'Enterprise ID': 'demo.name',
            },
          ],
        ]
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })
  it('should throw CustomError for invalid topic (missing columns)', async () => {
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockResolvedValue(
        'Email,Access,Role,Status\ninvalid.email,,Admin,Inactive'
      ),
      download: jest.fn().mockResolvedValue({ readableStreamBody: { pipe: jest.fn() } }),
    })
  
    await expect(
      bulkUploadData(
        'bad_columns.csv',
        '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    ).rejects.toThrow('This file is for a different topic. Please upload the correct one.')
  })
  
  it('Negative scenario - Invalid data', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'First Name,Last Name,Role,Status,Error Description\nDemo,Name,Client Admin,Active,Invalid Email'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    const result = await bulkUploadData(
      'abc.csv',
      '70247FCD-7ABC-41E2-8C33-81A8158BD714',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('error')
    expect(result.success).toBe(false)
  })

  it('Negative scenario - file upload failed', async () => {
    getBlockBlobClient.mockReturnValue({
      uploadData: jest.fn().mockResolvedValue(),
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: false } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue(
          'First Name,Last Name,Enterprise ID,Error Description\nDemo,User,demo.user,Some Error'
        ),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })

    const result = await bulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
      [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('error')
    expect(result.success).toBe(false)
  })

    it('Negative scenario- SP failed ', async () => {
      sequelize.query.mockImplementation((query) => {
        const data = query.split(' ')
        if (data.includes('[usp_activeordeactivateuser_v1]')) {
          return [
            [
              {
                success: 'failed',
                Output_JSON: JSON.stringify([
                  { OutputMessage: 'failed!', OutputCode: 0 },
                ]),
              },
            ],
          ]
        } else
          return [
            {
              'Enterprise ID': 'demo.name',
            },
          ]
      })
      await expect(
        bulkUploadData('abc.csv', '70247FCD-7ABC-41E2-8C33-81A8158BD714', [
          { UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' },
        ])
      ).rejects.toThrow(Error)
    })

    it('should process clean valid data and update progress', async () => {
      getBlockBlobClient.mockReturnValue({
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        downloadToBuffer: jest.fn().mockResolvedValue(
          'First Name,Last Name,Enterprise ID,Email,Access,Role,Status\nJohn,Doe,jdoe,john.doe@accenture.com,Create,Admin,Active'
        ),
        beginCopyFromURL: jest.fn(() => ({
          pollUntilDone: jest.fn(),
          operation: { state: { isCompleted: true } },
        })),
        delete: jest.fn(),
      })
    
      sequelize.query
        .mockResolvedValueOnce([]) 
        .mockResolvedValueOnce([]) 
        .mockResolvedValueOnce([
          [{
            Output_JSON: JSON.stringify([{ OutputMessage: 'Success!', OutputCode: 1 }])
          }]
        ])
        .mockResolvedValueOnce([
          [{ name: 'Test Client' }]
        ])
    
      const result = await bulkUploadData(
        'valid.csv',
        '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
      )
    
      expect(result.success).toBe(true)
      expect(result.totalRecord).toBeGreaterThan(0)
    })

    it('should create error .xlsm when data contains validation failures', async () => {
  getBlockBlobClient.mockReturnValue({
    getContainerClient: jest.fn().mockReturnThis(),
    getBlockBlobClient: jest.fn().mockReturnThis(),
    downloadToBuffer: jest.fn().mockResolvedValue(
      'First Name,Last Name,Email,Access,Role,Status\n,,bademail,Create,Admin,Inactive'
    ),
    download: jest.fn().mockResolvedValue({ readableStreamBody: { pipe: jest.fn() } }),
    uploadData: jest.fn().mockResolvedValue()
  })

  sequelize.query.mockImplementation((query) => {
    if (query.includes('CLIENT_NAME_QUERY')) {
      return [[{ name: 'Test Client' }]]
    }
    return []
  })

  const result = await bulkUploadData(
    'errors.csv',
    '70247FCD-7ABC-41E2-8C33-81A8158BD714',
    [{ UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730' }]
  )

  expect(result.success).toBe(false)
  expect(result).toHaveProperty('errorFileName')
  expect(result.errorFileName.endsWith('.xlsm')).toBe(true)
})

it('should throw for missing required columns (First Name, Last Name)', async () => {
  getBlockBlobClient.mockReturnValueOnce({
    getContainerClient: jest.fn().mockReturnThis(),
    getBlockBlobClient: jest.fn().mockReturnThis(),
    downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('Email,Role\nbad@email.com,Admin')),
  })

  await expect(
    bulkUploadData('missing_columns.csv', 'client-id', [{ UserInfoUId: 'user-id' }])
  ).rejects.toThrow('This file is for a different topic')
})

it('should throw for invalid file type (.txt)', async () => {
  getBlockBlobClient.mockReturnValueOnce({
    getContainerClient: jest.fn().mockReturnThis(),
    getBlockBlobClient: jest.fn().mockReturnThis(),
    downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('just some text')),
  })

  await expect(
    bulkUploadData('badfile.txt', 'client-id', [{ UserInfoUId: 'user-id' }])
  ).rejects.toThrow('Invalid file type')
})
  })
  describe('templateExport', () => {
    const userInfoUId = '91455f40-9b26-4705-a189-0218e6051730'
    const clientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    beforeEach(() => {
      sequelize.query.mockImplementation(() => [data])
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

    let data = [
      [
        {
          Output_JSON:
            '[{"Name":"Test User","Enterprise ID":"test.user","Email":"test.user@accenture.com","Role":"Developer","Access":"Create","Program":null,"Project":null,"Status":"Active"}]',
        },
      ],
      4,
    ]

    it('success scenario', async () => {
      getBlockBlobClient.mockReturnValue({
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        downloadToBuffer: jest
          .fn()
          .mockResolvedValue('Name,Enterprise ID,Email,Role,Access,Program,Project,Status,Error Description\nTest,test.user,test.user@accenture.com,Developer,Create,,,Active'),
      })

      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue(Buffer.from(data)),
        sheet: jest.fn(() => ({
          row: jest.fn(() => ({
            cell: jest.fn(() => ({
              value: jest.fn(() => {
                return 'Mocked Cell Value'
              }),
            })),
          })),
          cell: jest.fn(() => ({
            value: jest.fn(() => {
              return 'Mocked Cell Value'
            }),
          })),
        })),
      })
      const result = await userTemplateExport(clientUId, userInfoUId)
      expect(result.fileBuffer).toBeInstanceOf(Buffer)
    })

    it('should throw blob storage error', async () => {
      getBlockBlobClient.mockImplementation(() => {
        throw new InternalError('error')
      })
      await expect(userTemplateExport(clientUId, userInfoUId)).rejects.toThrow(InternalError)
    })
  })  

  describe('getUserInfoData', () => {
    const clientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    const userInfoUId = '91455f40-9b26-4705-a189-0218e6051730'
    let data = [
      [
        {
          Output_JSON:
            '[{"Name":"Test User","Enterprise ID":"test.user","Email":"test.user@accenture.com","Role":"Developer","Access":"Create","Program":null,"Project":null,"Status":"Active"}]',
        },
      ],
      4,
    ]
    beforeEach(() => {
      sequelize.query.mockImplementation(() => data)
    })

    afterEach(() => {
      jest.clearAllMocks()
      sequelize.query.mockReset()
    })

    it('success scenario', async () => {
      const result = await getUserInfoData(clientUId, userInfoUId)
      expect(result[0].Name).toEqual('Test User')
    })

    it('should throw 500 when error is unknown', async () => {
      const mockError = new Error('Internal error occurred')
      sequelize.query.mockRejectedValue(mockError)
      await expect(getUserInfoData(clientUId, userInfoUId)).rejects.toThrow(Error)
    })
  })

  describe('masterDataWriting', () => {
    const clientUId = '70247FCD-7ABC-41E2-8C33-81A8158BD714'
    const mockBlob = Buffer.from('fake-binary')
  
    it('should write master data to workbook template', async () => {
      const outputJson = JSON.stringify([
        { Program: 'Test Program', Project: 'Test Project' },
        { Program: 'Another Program', Project: 'Another Project' }
      ])
  
      sequelize.query.mockResolvedValueOnce([
        [{ clientName: 'TestClient', clientId: '1234', Output_JSON: outputJson }]
      ])
  
      const workbook = {
        outputAsync: jest.fn().mockResolvedValue(Buffer.from('output')),
        sheet: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn()
          }))
        }))
      }
  
      XlsxPopulate.fromDataAsync.mockResolvedValue(workbook)
  
      const result = await require('../../controller/UserController').masterDataWriting(mockBlob, clientUId)
      expect(result).toBeInstanceOf(Buffer)
      expect(workbook.sheet).toHaveBeenCalledWith('masterData')
    })
  
    it('should handle empty master data', async () => {
      sequelize.query.mockResolvedValueOnce([
        [{ clientName: 'TestClient', clientId: '1234', Output_JSON: '[]' }]
      ])
  
      const workbook = {
        outputAsync: jest.fn().mockResolvedValue(Buffer.from('output')),
        sheet: jest.fn(() => ({
          cell: jest.fn(() => ({
            value: jest.fn()
          }))
        }))
      }
  
      XlsxPopulate.fromDataAsync.mockResolvedValue(workbook)
  
      const result = await require('../../controller/UserController').masterDataWriting(mockBlob, clientUId)
      expect(result).toBeInstanceOf(Buffer)
    })
  })
  
  describe('userTemplateExport - cache miss path', () => { 

    it('should set redis cache after generating XLSX from template', async () => {
      const { redis } = require('../../redis')
      const fakeBuffer = Buffer.from('buffered-xlsx')
      redis.get.mockResolvedValue(null)
      redis.set.mockClear()
    
      getBlockBlobClient.mockReturnValue({
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('raw-template')),
      })
    
      sequelize.query
        .mockResolvedValueOnce([
          [{
            Output_JSON: JSON.stringify([{ Name: 'Mock User', 'Enterprise ID': 'mock.id' }])
          }]
        ])
        .mockResolvedValueOnce([
          [{ name: 'Test Client' }]
        ])
    
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        outputAsync: jest.fn().mockResolvedValue(fakeBuffer),
        sheet: jest.fn(() => ({
          cell: jest.fn(() => ({ value: jest.fn() })),
          range: jest.fn(() => ({ value: jest.fn() }))
        }))
      })
    
      const result = await userTemplateExport({
        clientId: '70247FCD-7ABC-41E2-8C33-81A8158BD714',
        userInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
      })
    
      expect(result.fileBuffer).toEqual(fakeBuffer)
      expect(redis.set).toHaveBeenCalledWith(
        expect.stringContaining('70247FCD-7ABC-41E2-8C33-81A8158BD714'),
        fakeBuffer
      )
    })
    

    it('should insert a bulk download history record', async () => {
    sequelize.query.mockResolvedValue([])
  
    const fn = require('../../controller/UserController').insertUserinfoTemplateBulkDownloadHistory
    await fn('client-id', 'UserTemplate', 'Download', 'user-id')
  
    expect(sequelize.query).toHaveBeenCalledWith(
      expect.stringContaining('INSERT INTO BulkHistory'),
      expect.objectContaining({
        replacements: expect.objectContaining({
          type: 'UserTemplate',
          transactionType: 'Download',
          clientUId: 'client-id',
          userInfoUId: 'user-id',
        }),
      })
    )
  })
  
  
  })
  
  describe('insertUserinfoTemplateBulkDownloadHistory', () => {
    it('should insert bulk history download record', async () => {
      sequelize.query.mockResolvedValueOnce([])
  
      const fn = require('../../controller/UserController').insertUserinfoTemplateBulkDownloadHistory
      await fn('client-id', 'template', 'download', 'user-id')
  
      expect(sequelize.query).toHaveBeenCalledWith(expect.stringContaining('INSERT INTO BulkHistory'), expect.any(Object))
    })
  })
  
})
