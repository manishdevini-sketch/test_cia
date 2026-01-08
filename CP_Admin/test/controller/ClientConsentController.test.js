const {InternalError, CustomError } = require('@cp/common')
const XlsxPopulate = require('xlsx-populate')
const ClientLabelMapping = require('../../model/ClientLabelMapping')
const { getBlockBlobClient } = require('../../utils/blob-client')
const {
    clientConsentBulkUploadData,
    clientConsentGetAllData,
} = require('../../controller/ClientConsentController')
const sequelize = require('../../config/database')

jest.mock('xlsx-populate')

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

jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(),
  streamToBuffer: jest
    .fn()
    .mockResolvedValue(
      '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>'
    ),
}))

jest.mock('../../model/ClientLabelMapping', () => ({
  findAll: jest.fn(),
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

describe('bulkUploadData', () => {
  beforeEach(() => {
    global.console = { log: jest.fn(), error: jest.fn() };
    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      beginCopyFromURL: jest.fn(() => ({
        pollUntilDone: jest.fn(),
        operation: { state: { isCompleted: true } },
      })),
      delete: jest.fn().mockResolvedValue(),
      downloadToBuffer: jest
        .fn()
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test'),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_dataconsentsbulkupload]')) {
        return [[{ Output_JSON: '[{"OutputCode":1,"OutputMessage":"Success!"}]' }]]
      } else
        return [
          [
            {
              ["Client Id"]: null,
              ["Client Name"]: 'unitestconsent001',
              ["Industry"]: 'Industry1',
              ["Data Consent (Y/N)"]: 'Y',
              ["Date consent given"]: '04/04/2024',
              ["Time consent given"]: '22:00:00',
              ["Date consent valid until"]:'05/05/2025',
              ["Time consent valid until"]:'22:00:00',
              ["Name of individual providing consent"]:'test',
              ["Data source"]:'TGPS',
              ["Input made by"]:'test',
              ["Comments"]:'test'
            },
          ],
        ]
    })
  })
  afterEach(() => {
    jest.clearAllMocks()
  })

  it('success scenario', async () => {
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.errorFileName).toEqual(null)
    expect(result.message).toEqual('Success')
  })

  it('Negative scenario- Invalid data ', async () => {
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
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,L,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test'),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario- file upload failed ', async () => {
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
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,L,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test'),
     
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730'
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })


  it('Negative scenario- file upload failed due to joi validations fails ', async () => {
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
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04-04/2024,28:00:00,05-05/2025,28:00:00,test,test,test,test,bf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04/04/2024,20:00:00,04/04/2024,20:00:00,test,TGPS,test,test'),
     
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730'
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })


  it('Negative scenario- SP failed InternalError', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_dataconsentsbulkupload]')) {
        return [
          [
            {
              error: JSON.stringify([{ status: 500, message: 'custom error' }])
            }  
          ]
        ]
      } else
        return [
          [
            {
              ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
              Title: 'Work_loc122',
            },
          ],
        ]
    })
    await expect(
      clientConsentBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
    ).rejects.toThrow(Error)
  })


  it('Negative scenario- SP failed CustomError', async () => {
    sequelize.query.mockImplementation((query) => {
      const data = query.split(' ')
      if (data.includes('[usp_dataconsentsbulkupload]')) {
        return [
          [
            {
              error: JSON.stringify([{ status: 422, message: 'custom error' }])
            }  
          ]
        ]
      } 
    })

    
    await expect(
      clientConsentBulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
      )
    ).rejects.toThrow(Error)
  })

  it('Negative scenario- Duplicate records ', async () => {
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
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test'),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })


  
  it('Negative scenario- having valid and invalid records', async () => {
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
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient1,Industry1,Y,04-04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test'),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

  it('Negative scenario- having valid and invalid records', async () => {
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
        .mockResolvedValue('Client Id,Client Name,Industry,Data Consent (Y/N),Date consent given,Time consent given,Date consent valid until,Time consent valid until,Name of individual providing consent,Data source,Input made by,Comments\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient1,Industry1,Y,04-04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test\nbf21b0f0-3c20-4287-a62c-269a85069956,ISStestClient,Industry1,Y,04/04/2024,20:00:00,05/05/2025,20:00:00,test,TGPS,test,test'),
      download: jest
        .fn()
        .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
    })
    XlsxPopulate.fromDataAsync.mockResolvedValue({
      outputAsync: jest.fn().mockResolvedValue([]),
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(() => {
            return 'Mocked Cell Value'
          }),
        })),
      })),
    })
    const result = await clientConsentBulkUploadData(
      'abc.csv',
      '91455f40-9b26-4705-a189-0218e6051730',
    )
    expect(result).toHaveProperty('errorFileName')
    expect(result).toHaveProperty('message')
    expect(result.message).toEqual('Failed')
  })

const mockclient=[
  [
    {
      clientUId: "BF21B0F0-3C20-4287-A62C-269A85069956",
      name: "ISStestClient",
      industry: "Industry1",
      consent: "Y",
      consentGivenDate: "2024-05-07",
      ConsentGivenTime: "08:30:00",
      consentValidDate: "2024-05-20",
      consentValidTime: "08:30:00",
      consentProvider: "Person 1",
      dataSource: "TGPS",
      inputBy: "People 1",
      comments: "testing",
    },
    {
      clientUId: "0259691A-E2D1-452C-AEC4-30E01400FE7A",
      name: "RN",
      industry: "Industry2",
      consent: "Y",
      consentGivenDate: "2024-05-07",
      ConsentGivenTime: "08:30:00",
      consentValidDate: "2024-05-20",
      consentValidTime: "08:30:00",
      consentProvider: "Person 1",
      dataSource: "TGPS",
      inputBy: "People 1",
      comments: "testing",
    },
    {
      clientUId: "0259691A-E2D1-452C-AEC4-30E01400FE7A",
      name: "RN",
      industry: "Industry2",
      consent: "Y",
      consentGivenDate: "2024-05-07",
      ConsentGivenTime: "08:30:00",
      consentValidDate: "2024-05-20",
      consentValidTime: "08:30:00",
      consentProvider: "Person 1",
      dataSource: "RN INPUT",
      inputBy: "People 1",
      comments: "testing",
    },
    {
      clientUId: "0259691A-E2D1-452C-AEC4-30E01400FE7A",
      name: "RN",
      industry: "Industry2",
      consent: "Y",
      consentGivenDate: "2024-04-25",
      ConsentGivenTime: "10:10:20",
      consentValidDate: "2024-04-28",
      consentValidTime: "12:34:45",
      consentProvider: "Admin",
      dataSource: "ISS",
      inputBy: "Esakiya",
      comments: null,
    },
    {
      clientUId: "0259691A-E2D1-452C-AEC4-30E01400FE7A",
      name: "RN",
      industry: "Industry2",
      consent: "Y",
      consentGivenDate: "2024-04-25",
      ConsentGivenTime: "10:10:20",
      consentValidDate: "2024-04-27",
      consentValidTime: "12:34:45",
      consentProvider: "Admin",
      dataSource: "Internal",
      inputBy: "Esakiya",
      comments: null,
    },
  ],
  5,
]
  it("success scenario when query type is excel", async () => {
    sequelize.query.mockImplementation((query)=>{
    if (query.includes(`c.clientUId`)){
        return mockclient
      }
    })
    const result =  await clientConsentGetAllData();
     expect(result).toHaveProperty('fileBuffer');
  });

  it("Error scenario when query type is excel- sp failed, internal error", async () => {
    
    sequelize.query.mockImplementation((query)=>{
      if(query.includes("c.clientUId")){
        return Error("test")
      } 
     
    })

     await expect (clientConsentGetAllData())
     .rejects.toThrow(TypeError);    
  });

})
