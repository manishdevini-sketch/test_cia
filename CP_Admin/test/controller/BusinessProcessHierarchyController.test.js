const {
  CustomError,
  DataNotFound,
  InternalError,
  API_ROLES
} = require('@cp/common')

const controller = require('../../controller/BusinessProcessHierarchyController');


const XlsxPopulate = require('xlsx-populate')
const {
  RestError
} = require('@azure/storage-blob')
const sequelize = require('../../config/database')
const ClientLabelMapping = require('../../model/ClientLabelMapping')
const {
  getBlockBlobClient,
  getBlobService,
} = require('../../utils/blob-client')
const {
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  getBPHDownloadData,
  templateExport,
  validateDataV3,
  insertBusinessProcessHierarchyBulkDownloadHistory,
  getClientLabels,
  executeSoftDeleteStoredProcedure,
  getBPHTableData,
  processBPHErrorFile,
  templateExportv2,
  uploadValidation,
  validationcountresult,
  fillEmptyAndRenameIds,
  processLabels,
  validateData

} = require('../../controller/BusinessProcessHierarchyController')
const {
  BulkHistoryType,
  TransactionType
} = require('../../config/constant')
const constant = require('../../config/constant')
const {
  dataValidationSchemaBphv3
} = require('../../utils/joi-validation')
  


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

jest.mock('xlsx-populate')
jest.mock('../../utils/blob-client', () => ({
  getBlockBlobClient: jest.fn(),
  getBlobService: jest.fn(),
  streamToBuffer: jest
      .fn()
      .mockResolvedValue(
          '<Buffer 5b 7b 22 6b 65 79 31 22 3a 22 76 61 6c 75 65 31 22 2c 22 6b 65 79 32 22 3a 22 76 61 6c 75 65 32 22 7d 2c 7b 22 6b 65 79 33 22 3a 22 76 61 6c 75 65 33 22 2c 22 6b 65 79 34 22 3a 22 76 61 6c 75 65 34 22 7d 5d>'
      ),
}))

jest.mock('../../model/ClientLabelMapping', () => ({
  findAll: jest.fn(),
}))

describe('BusinessProcessHierarchyController', () => {
  describe('bulkUploadData', () => {
      beforeEach(() => {
          ClientLabelMapping.findAll.mockResolvedValue([{
                  Field: 'ProcessLevel1',
                  LabelName: 'Process (Level 1)'
              },
              {
                  Field: 'ProcessLevel2',
                  LabelName: 'Process (Level 2)'
              },
              {
                  Field: 'ProcessLevel3',
                  LabelName: 'Process (Level 3)'
              },
          ])
          getBlockBlobClient.mockReturnValue({
              getContainerClient: jest.fn().mockReturnThis(),
              getBlockBlobClient: jest.fn().mockReturnThis(),
              beginCopyFromURL: jest.fn(() => ({
                  pollUntilDone: jest.fn(),
                  operation: {
                      state: {
                          isCompleted: true
                      }
                  },
              })),
              delete: jest.fn().mockResolvedValue(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue(
                      'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3'
                  ),
              download: jest
                  .fn()
                  .mockResolvedValue({
                      readableStreamBody: [{
                          id: 1
                      }]
                  }),
          })
          sequelize.query.mockImplementation((query) => {
              const data = query.split(' ')
              if (data.includes('[usp_bphbulkupload]')) {
                  return [
                      [{
                          Output_JSON: '[{"OutputCode":1}]'
                      }]
                  ]
              } else
                  return [
                      [{
                          'Process (Level 1)': 'BPH1',
                          'Process (Level 2)': 'BPH2',
                          'Process (Level 3)': 'BPH3',
                      }, ],
                  ]
          })
      })
      afterEach(() => {
          jest.clearAllMocks()
      })

      it('success scenario', async () => {
          const result = await bulkUploadData(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730',
              [{
                  UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
              }]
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
                  operation: {
                      state: {
                          isCompleted: true
                      }
                  },
              })),
              delete: jest.fn().mockResolvedValue(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue(
                      'Process (Level 1),Process (Level 2),Process (Level 3),Notes\nBPH1,BPH2,BPH3,Notes'
                  ),
              download: jest
                  .fn()
                  .mockResolvedValue({
                      readableStreamBody: [{
                          id: 1
                      }]
                  }),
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
          const result = await bulkUploadData(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730',
              [{
                  UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
              }]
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
                  operation: {
                      state: {
                          isCompleted: false
                      }
                  },
              })),
              delete: jest.fn().mockResolvedValue(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue(
                      'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3,905'
                  ),
              download: jest
                  .fn()
                  .mockResolvedValue({
                      readableStreamBody: [{
                          id: 1
                      }]
                  }),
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
          const result = await bulkUploadData(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730',
              [{
                  UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
              }]
          )
          expect(result).toHaveProperty('errorFileName')
          expect(result).toHaveProperty('message')
          expect(result.message).toEqual('Failed')
      })

      it('Negative scenario- Not Unique title ', async () => {
          getBlockBlobClient.mockReturnValue({
              uploadData: jest.fn().mockResolvedValue(),
              getContainerClient: jest.fn().mockReturnThis(),
              getBlockBlobClient: jest.fn().mockReturnThis(),
              beginCopyFromURL: jest.fn(() => ({
                  pollUntilDone: jest.fn(),
                  operation: {
                      state: {
                          isCompleted: true
                      }
                  },
              })),
              delete: jest.fn().mockResolvedValue(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue(
                      'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3\n,BPH1, BPH2, BPH3'
                  ),
              download: jest.fn().mockResolvedValue({
                  readableStreamBody: []
              }),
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
          const result = await bulkUploadData(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730',
              [{
                  UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
              }]
          )
          expect(result).toHaveProperty('errorFileName')
          expect(result).toHaveProperty('message')
          expect(result.message).toEqual('Failed')
      })

      it('Negative scenario- SP failed ', async () => {
          sequelize.query.mockImplementation((query) => {
              const data = query.split(' ')
              if (data.includes('[usp_bphbulkupload]')) {
                  return [
                      [{
                          success: 'Failed',
                          ERROR: 'Error from DB'
                      }]
                  ]
              } else
                  return [
                      [{
                          ChangeImpactUId: '0B7CD97D-D6B9-4283-B7DD-2815405706BC',
                          Title: 'Work_loc122',
                      }, ],
                  ]
          })
          await expect(
              bulkUploadData(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  [{
                      UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
                  }]
              )
          ).rejects.toThrow(Error)
      })

      it('Negative scenario- No labels ', async () => {
          ClientLabelMapping.findAll.mockResolvedValue([])
          await expect(
              bulkUploadData(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  [{
                      UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
                  }]
              )
          ).rejects.toThrow(Error)
      })

      it('Negative scenario- Missing labels ', async () => {
          ClientLabelMapping.findAll.mockResolvedValue([{
              Field: 'Level01',
              LabelName: 'Level 1'
          }, ])
          await expect(
              bulkUploadData(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  [{
                      UserInfoUId: '91455f40-9b26-4705-a189-0218e6051730'
                  }]
              )
          ).rejects.toThrow(Error)
      })
  })

  describe('bulkUploadDataV2', () => {
      beforeEach(() => {
          ClientLabelMapping.findAll.mockResolvedValue([{
                  Field: 'ProcessLevel1',
                  LabelName: 'Process (Level 1)'
              },
              {
                  Field: 'ProcessLevel2',
                  LabelName: 'Process (Level 2)'
              },
              {
                  Field: 'ProcessLevel3',
                  LabelName: 'Process (Level 3)'
              },
          ])
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
              generateErrorFileInErrorContainer: jest
                  .fn()
                  .mockResolvedValue('abc.xlsm'),
          })
          sequelize.query.mockResolvedValue([
              [{
                  success: 'success',
                  Output_JSON: JSON.stringify([{
                      OutputMessage: 'Success!',
                      OutputCode: 1
                  }, ]),
              }, ],
          ])
      })

      afterEach(() => {
          jest.clearAllMocks()
      })

      it('success scenario', async () => {
          const result = await bulkUploadDataV2(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730'
          )

          expect(result).toEqual({
              success: true,
              totalRecordToBeInserted: 1,
              totalRecordInserted: 1,
              totalFailedInserted: 0,
              errorFileName: null,
          })
      })

      it('success scenario - partial inserts with invalid records', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3\n, BPH5, BPH6'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
              generateErrorFileInErrorContainer: jest
                  .fn()
                  .mockResolvedValue('abc.xlsm'),
          })

          getBlockBlobClient.mockReturnValue({
              uploadData: jest.fn().mockResolvedValue(),
              getContainerClient: jest.fn().mockReturnThis(),
              getBlockBlobClient: jest.fn().mockReturnThis(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue('bph1 cannot be empty.,'),
              download: jest
                  .fn()
                  .mockResolvedValue({
                      readableStreamBody: [{
                          id: 1
                      }]
                  }),
          })


          const result = await bulkUploadDataV2(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730'
          )
          // Check for success
          expect(result.success).toBe(true);

          // Check for totalRecordToBeInserted
          expect(result.totalRecordToBeInserted).toBe(2);

          // Check for totalRecordInserted
          expect(result.totalRecordInserted).toBe(1);

          // Check for totalFailedInserted
          expect(result.totalFailedInserted).toBe(1);
      })

      it('negative scenario - file not found', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockRejectedValue(new RestError()),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3\n, BPH5, BPH6'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
              generateErrorFileInErrorContainer: jest
                  .fn()
                  .mockResolvedValue('abc.xlsm'),
          })

          await expect(
              bulkUploadDataV2(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730'
              )
          ).rejects.toThrow(RestError)
      })

      it('negative scenario - copying blob to completed container error', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3\n, BPH5, BPH6'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest
                  .fn()
                  .mockRejectedValue(new RestError()),
              generateErrorFileInErrorContainer: jest
                  .fn()
                  .mockResolvedValue('abc.xlsm'),
          })

          await expect(
              bulkUploadDataV2(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730'
              )
          ).rejects.toThrow(RestError)
      })

      it('negative scenario - generate error file error', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3\n, BPH5, BPH6'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
              generateErrorFileInErrorContainer: jest
                  .fn()
                  .mockRejectedValue(new RestError()),
          })

          const result = await bulkUploadDataV2(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              '91455f40-9b26-4705-a189-0218e6051730'
          )
          expect(result.success).toBe(true);

          expect(result.totalRecordToBeInserted).toBe(2);

          expect(result.totalRecordInserted).toBe(1);

          expect(result.totalFailedInserted).toBe(1);

      })

      it('negative scenario - file upload failed, duplicate record', async () => {
          sequelize.query.mockResolvedValue([
              [{}],
              {
                  error: new Error()
              }
          ])

          await expect(
              bulkUploadDataV2(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730'
              )
          ).rejects.toThrow()
      })

      it('negative scenario - file upload failed, DB connection issue', async () => {
          sequelize.query.mockRejectedValue([
              [{}],
              {
                  error: new Error()
              }
          ])

          await expect(
              bulkUploadDataV2(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730'
              )
          ).rejects.toThrow()
      })

      it('negative scenario - No labels ', async () => {
          ClientLabelMapping.findAll.mockResolvedValue([])
          await expect(
              bulkUploadDataV2(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730'
              )
          ).rejects.toThrow(Error)
      })

      it('negative scenario - missing labels ', async () => {
          ClientLabelMapping.findAll.mockResolvedValue([{
              Field: 'Level01',
              LabelName: 'Level 1'
          }, ])
          await expect(
              bulkUploadDataV2(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  '91455f40-9b26-4705-a189-0218e6051730'
              )
          ).rejects.toThrow(Error)
      })
  })

  describe('insertBusinessProcessHierarchyBulkDownloadHistory', () => {
      const clientUId = '6d3ec721-1688-48ab-81ef-1bd212514a95'
      const userInfoUId = '6d3ec721-1688-48ab-81ef-1bd212514a86'
      const data = [{
          processLevel1: 'A',
          processLevel2: 'B',
          processLevel3: 'C',
      }, ]

      afterEach(() => {
          jest.clearAllMocks()
      })

      it('success scenario', async () => {
          await insertBusinessProcessHierarchyBulkDownloadHistory(clientUId, BulkHistoryType.BusinessProcessHierarchy, TransactionType.Download, userInfoUId)
          expect(sequelize.query).toBeCalled()
      })

  })

  describe('getBPHDownloadData', () => {
      const clientUId = '6d3ec721-1688-48ab-81ef-1bd212514a95'
      const data = [{
          processLevel1: 'A',
          processLevel2: 'B',
          processLevel3: 'C',
      }, ]

      beforeEach(() => {
          sequelize.query.mockImplementation((query) => [data])
      })

      afterEach(() => {
          jest.clearAllMocks()
      })

      it('success scenario', async () => {
          const result = await getBPHDownloadData(clientUId)
          expect(result).toEqual(data)
      })

      it('should throw 404 when no data is found', async () => {
          sequelize.query.mockImplementation((query) => [])
          await expect(getBPHDownloadData(clientUId)).rejects.toThrow(DataNotFound)
      })

      it('should throw 500 when error is unknown', async () => {
          sequelize.query.mockRejectedValue(new Error())
          await expect(getBPHDownloadData(clientUId)).rejects.toThrow(InternalError)
      })
  })

  describe('templateExport', () => {
      const clientUId = '6d3ec721-1688-48ab-81ef-1bd212514a95'
      const data = [{
          BusinessProcessHierarchyUId: '6d3ec721-1688-48ab-81ef-1bd212514a91',
          processLevel1: 'A',
          BusinessProcessHierarchyUId2: '6d3ec721-1688-48ab-81ef-1bd212514a92',
          processLevel2: 'B',
          BusinessProcessHierarchyUId3: '6d3ec721-1688-48ab-81ef-1bd212514a93',
          processLevel3: 'C',
      }, ]

      beforeEach(() => {
          sequelize.query.mockImplementation((query) => [data])
          ClientLabelMapping.findAll.mockResolvedValue([{
                  Field: 'ProcessLevel1',
                  LabelName: 'Process (Level 1)'
              },
              {
                  Field: 'ProcessLevel2',
                  LabelName: 'Process (Level 2)'
              },
              {
                  Field: 'ProcessLevel3',
                  LabelName: 'Process (Level 3)'
              },
          ])
      })

      afterEach(() => {
          jest.clearAllMocks()
      })

      it('success scenario', async () => {
          getBlockBlobClient.mockReturnValue({
              getContainerClient: jest.fn().mockReturnThis(),
              getBlockBlobClient: jest.fn().mockReturnThis(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue(
                      'Process (Level 1),Process (Level 2),Process (Level 3),Error Description\nA,B,C'
                  ),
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
              })),
          })

          const result = await templateExport(clientUId)
          expect(result).toBeInstanceOf(Buffer)
      })

      it('should throw blob storage error', async () => {
          getBlockBlobClient.mockImplementation(() => {
              throw new InternalError('error')
          })
          await expect(templateExport(clientUId)).rejects.toThrow(InternalError)
      })
  })

  describe('bulkUploadDataV3', () => {
      const mockContext = {
          roles: [API_ROLES.EnterpriseAdminEditor],
          userInfoUId: 'myUserId',
          email: 'test@accenture.com',
      };

      beforeAll(() => {
          global.mockContext = mockContext;
      });
      beforeEach(() => {
          ClientLabelMapping.findAll.mockResolvedValue([{
                  Field: 'ProcessLevel1',
                  LabelName: 'Process (Level 1)'
              },
              {
                  Field: 'ProcessLevel2',
                  LabelName: 'Process (Level 2)'
              },
              {
                  Field: 'ProcessLevel3',
                  LabelName: 'Process (Level 3)'
              },
          ])
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Business Process Level 1 ID,Business Process Level 2 ID,Business Process Level 3 ID,Process (Level 1), Process (Level 2), Process (Level 3), Status\n6d3ec721-1688-48ab-81ef-1bd212514a91,6d3ec721-1688-48ab-81ef-1bd212514a91,6d3ec721-1688-48ab-81ef-1bd212514a91,BPH1, BPH2, BPH3, Active'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
          })
          sequelize.query.mockResolvedValue([
              [{
                  success: 'success',
                  Output_JSON: JSON.stringify([{
                      OutputMessage: 'Success!',
                      OutputCode: 1
                  }, ]),
              }, ],
          ])
      })

      afterEach(() => {
          jest.clearAllMocks()
      })

      it('success scenario', async () => {
          const result = await bulkUploadDataV3(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
             mockContext,
             '91455f40-9b26-4705-a189-0218e6051730'
          )

          expect(result).toEqual({
              success: true,
              totalRecordToBeInserted: 1,
              totalRecordInserted: 1,
              totalFailedInserted: 0,
              totalRecordToBeDeactivated: 0,
              totalRecordDeactivated: 0,
              totalRecordFailedToDeactivate: 0,
              errorFileName: null,
          })
      })

      it('success scenario - partial inserts with invalid records', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3),Status\nBPH1, BPH2, BPH3, Active\n, ,BPH5, BPH6,Active'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
          })

          getBlockBlobClient.mockReturnValue({
              uploadData: jest.fn().mockResolvedValue(),
              getContainerClient: jest.fn().mockReturnThis(),
              getBlockBlobClient: jest.fn().mockReturnThis(),
              downloadToBuffer: jest
                  .fn()
                  .mockResolvedValue('bph1 cannot be empty.,'),
              download: jest
                  .fn()
                  .mockResolvedValue({
                      readableStreamBody: [{
                          id: 1
                      }]
                  }),
          })

          const result = await bulkUploadDataV3(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
             mockContext
          )
          // Combine both date and time
          expect(result.success).toBe(true);
          expect(result.totalRecordToBeInserted).toBe(2);
          expect(result.totalRecordInserted).toBe(1);
          expect(result.totalFailedInserted).toBe(1);
          expect(result.totalRecordToBeDeactivated).toBe(0);
          expect(result.totalRecordDeactivated).toBe(0);
          expect(result.totalRecordFailedToDeactivate).toBe(0);
      })

      it('negative scenario - file not found', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockRejectedValue(new RestError()),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3),Status\nBPH1, BPH2, BPH3\n, BPH5, BPH6,Active'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
          })

          await expect(
              bulkUploadDataV3(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  mockContext
              )
          ).rejects.toThrow(RestError)
      })

      it('negative scenario - copying blob to completed container error', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3),Status\nBPH1, BPH2, BPH3, Active\n, BPH5, BPH6,,Active'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest
                  .fn()
                  .mockRejectedValue(new RestError()),
          })

          await expect(
              bulkUploadDataV3(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                 mockContext
              )
          ).rejects.toThrow(RestError)
      })

      it('negative scenario - generate error file error', async () => {
          getBlobService.mockReturnValue({
              getBlobFromContainer: jest.fn().mockReturnValue({
                  getProperties: jest.fn().mockResolvedValue({
                      contentLength: 100
                  }),
                  downloadToBuffer: jest
                      .fn()
                      .mockResolvedValue(
                          Buffer.from(
                              'Process (Level 1), Process (Level 2), Process (Level 3), Status\nBPH1, BPH2, BPH3, Active\n, BPH5, BPH6,,Active'
                          )
                      ),
              }),
              moveBlobToCompletedContainer: jest.fn(),
          })

          const result = await bulkUploadDataV3(
              'abc.csv',
              '91455f40-9b26-4705-a189-0218e6051730',
              mockContext
          )

          expect(result.success).toBe(true);

          expect(result.totalRecordToBeInserted).toBe(2);

          expect(result.totalRecordInserted).toBe(1);

          expect(result.totalFailedInserted).toBe(1);

          expect(result.totalRecordToBeDeactivated).toBe(0);

          expect(result.totalRecordDeactivated).toBe(0);
      })

      it('negative scenario - file upload failed, duplicate record', async () => {
          sequelize.query.mockResolvedValue([
              [{}],
              {
                  error: CustomError
              }
          ])

          await expect(
              bulkUploadDataV3(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  mockContext
              )
          ).rejects.toThrow()
      })

      it('negative scenario - file upload failed, DB connection issue', async () => {
          sequelize.query.mockRejectedValue([
              [{}],
              {
                  error: CustomError
              }
          ])

          await expect(
              bulkUploadDataV3(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  mockContext
              )
          ).rejects.toThrow()
      })

      it('negative scenario - No labels ', async () => {
          ClientLabelMapping.findAll.mockResolvedValue([])
          await expect(
              bulkUploadDataV3(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  mockContext
              )
          ).rejects.toThrow(Error)
      })

      it('negative scenario - missing labels ', async () => {
          ClientLabelMapping.findAll.mockResolvedValue([{
              Field: 'Level01',
              LabelName: 'Level 1'
          }, ])
          await expect(
              bulkUploadDataV3(
                  'abc.csv',
                  '91455f40-9b26-4705-a189-0218e6051730',
                  mockContext
              )
          ).rejects.toThrow(Error)
      })
  })

  describe('executeSoftDeleteStoredProcedure', () => {
      const totalRecordsToBeDeactivated = JSON.stringify([{
          id: 1
      }]);
      const UserInfoUID = '91455f40-9b26-4705-a189-0218e6051730';
      const clientId = '91455f40-9b26-4705-a189-0218e6051730';
      const fileName = 'test.csv';

      beforeEach(() => {
          jest.clearAllMocks();
      });

      it('should return results on success', async () => {
          sequelize.query.mockResolvedValueOnce([
              [{
                  id: 1
              }]
          ]);
          const result = await executeSoftDeleteStoredProcedure(
              totalRecordsToBeDeactivated,
              UserInfoUID,
              clientId,
              fileName
          );
          expect(result).toEqual([
              [{
                  id: 1
              }]
          ]);
      });

      it('should retry on failure and eventually succeed', async () => {
          sequelize.query
              .mockRejectedValueOnce(new Error('Temporary error'))
              .mockResolvedValueOnce([
                  [{
                      id: 1
                  }]
              ]);
          const result = await executeSoftDeleteStoredProcedure(
              totalRecordsToBeDeactivated,
              UserInfoUID,
              clientId,
              fileName
          );
          expect(result).toEqual([
              [{
                  id: 1
              }]
          ]);
          expect(sequelize.query).toHaveBeenCalledTimes(2);
      });

      it('should retry 3 times and throw error if all attempts fail', async () => {
          sequelize.query.mockRejectedValue(new Error('Temporary error'));
          await expect(
              executeSoftDeleteStoredProcedure(
                  totalRecordsToBeDeactivated,
                  UserInfoUID,
                  clientId,
                  fileName
              )
          ).rejects.toThrow(Error);
          expect(sequelize.query).toHaveBeenCalledTimes(3);
      });

  });

  describe('validateDataV3', () => {
      const clientId = '91455f40-9b26-4705-a189-0218e6051730';
      const csvData = [{
              'Process (Level 1)': 'BPH1',
              'Process (Level 2)': 'BPH2',
              'Process (Level 3)': 'BPH3',
              Status: 'Active'
          },
          {
              'Process (Level 1)': 'BPH4',
              'Process (Level 2)': 'BPH5',
              'Process (Level 3)': 'BPH6',
              Status: 'Deactive'
          },
      ];

      beforeEach(() => {
          jest.clearAllMocks();
      });

      it('should handle records without validation errors', async () => {
          const validationSchema = {
              validate: jest.fn().mockReturnValue({
                  error: null
              }),
          };
          const bphRecords = [{
              processLevel1: 'BPH1',
              processLevel2: 'BPH2',
              processLevel3: 'BPH3'
          }, ];
          ClientLabelMapping.findAll.mockResolvedValue([{
                  Field: 'ProcessLevel1',
                  LabelName: 'Process (Level 1)'
              },
              {
                  Field: 'ProcessLevel2',
                  LabelName: 'Process (Level 2)'
              },
              {
                  Field: 'ProcessLevel3',
                  LabelName: 'Process (Level 3)'
              },
          ]);
          jest.spyOn(require('../../controller/BusinessProcessHierarchyController'), 'getClientLabels').mockResolvedValue({
              [constant.PROCESS_LEVEL.Level1]: 'Process (Level 1)',
              [constant.PROCESS_LEVEL.Level2]: 'Process (Level 2)',
              [constant.PROCESS_LEVEL.Level3]: 'Process (Level 3)'
          });
          jest.spyOn(require('../../controller/BusinessProcessHierarchyController'), 'getBPHTableData').mockResolvedValue(bphRecords);
          jest.spyOn(require('../../utils/joi-validation'), 'dataValidationSchemaBphv3').mockReturnValue(validationSchema);

          const result = await validateDataV3(csvData, clientId);

          expect(result.validationPassedRecords).toEqual([csvData[0]]);
          expect(result.validationFailedRecords).toEqual([]);
          expect(result.totalRecordsToBeDeactivated).toEqual([csvData[1]]);
          expect(result.deactiveInvalidRecords).toEqual([]);
      });

    
      it('should push to deactiveInvalidRecords if validation fails and status is Deactive', async () => {
        const mockValidation = {
          validate: jest.fn().mockReturnValue({
            error: {
              details: [{ message: 'Field is required' }] // Simulating a validation error
            }
          })
        };
      
        const spy = jest.spyOn(require('../../utils/joi-validation'), 'dataValidationSchemaBphv3').mockReturnValue(mockValidation);
      
        const csvData = [{ Status: 'Deactive' }];
        const bphRecords = [];
      
        const result = await controller.validateDataV3(csvData, 'client-id', bphRecords);
      
        expect(result.deactiveInvalidRecords).toHaveLength(1); // Check that deactiveInvalidRecords has the correct record
        expect(result.deactiveInvalidRecords[0]).toHaveProperty('Error Description'); // Ensure Error Description is set
      
        spy.mockRestore(); 
      });


      it('should handle edge cases for validation and status handling in validateDataV3', async () => {
        const mockValidation = {
          validate: jest.fn().mockReturnValue({
            error: null 
          })
        };
      
        const spy = jest.spyOn(require('../../utils/joi-validation'), 'dataValidationSchemaBphv3').mockReturnValue(mockValidation);
      
        const csvData = [
          {
            Status: 'Active',
            'My Custom Level1': 'Level1Data',
            'My Custom Level2': 'Level2Data',
            'My Custom Level3': 'Level3Data',
            'My Custom Level1 ID': '',
            'My Custom Level2 ID': '',
            'My Custom Level3 ID': ''
          },
          {
            Status: 'Inactive',
            'My Custom Level1': 'Level1Data2',
            'My Custom Level2': 'Level2Data2',
            'My Custom Level3': 'Level3Data2',
            'My Custom Level1 ID': '',
            'My Custom Level2 ID': '',
            'My Custom Level3 ID': ''
          }
        ];
      
        const bphRecords = [];
      
        const result = await controller.validateDataV3(csvData, 'client-id', bphRecords);
      
        console.log('Total Records to be Deactivated:', result.totalRecordsToBeDeactivated);
        console.log('Validation Failed Records:', result.validationFailedRecords);
      
        expect(result.totalRecordsToBeDeactivated).toHaveLength(1); 
        expect(result.totalRecordsToBeDeactivated[0].Status).toBe('Inactive');
      
        expect(result.validationFailedRecords).toHaveLength(1); 
        expect(result.validationFailedRecords[0].Status).toBe('Active');
      
        spy.mockRestore();
      });
      


      it('should flag records as duplicates if level values match and IDs are empty', async () => {
        const mockValidation = {
          validate: jest.fn().mockReturnValue({
            error: null 
          })
        };
      
        const spy = jest.spyOn(require('../../utils/joi-validation'), 'dataValidationSchemaBphv3').mockReturnValue(mockValidation);
      
        const csvData = [
          {
            Status: 'Active',
            'My Custom Level1': 'Level1Data',
            'My Custom Level2': 'Level2Data',
            'My Custom Level3': 'Level3Data',
            'My Custom Level1 ID': '',
            'My Custom Level2 ID': '',
            'My Custom Level3 ID': ''
          },
          {
            Status: 'Active',
            'My Custom Level1': 'Level1Data',
            'My Custom Level2': 'Level2Data',
            'My Custom Level3': 'Level3Data',
            'My Custom Level1 ID': '',
            'My Custom Level2 ID': '',
            'My Custom Level3 ID': ''
          }
        ];
      
        const bphRecords = [
          {
            processLevel1: 'Level1Data',
            processLevel2: 'Level2Data',
            processLevel3: 'Level3Data'
          }
        ];
      
        jest.mock('../../config/constant', () => ({
          ERROR_DESCRIPTION: 'Unique entry is required to be accepted',
        }));
      
        const result = await controller.validateDataV3(csvData, 'client-id', bphRecords);
      
        expect(result.validationFailedRecords).toHaveLength(2); 
        expect(result.validationFailedRecords[0].Status).toBe('Active');
        expect(result.validationFailedRecords[0].ERROR_DESCRIPTION).toBe('Unique entry is required to be accepted');
        expect(result.validationFailedRecords[1].Status).toBe('Active');
        expect(result.validationFailedRecords[1].ERROR_DESCRIPTION).toBe('Unique entry is required to be accepted');
      
        spy.mockRestore();
      });
      
      
      
      
  });





  describe('processBPHErrorFile', () => {
    const clientId = 'client-id';
    const fileName = 'file.csv';
    const invalidRecords = [{ col1: 'A', col2: 'B' }];
  
    beforeEach(() => {
      jest.clearAllMocks();
      getBlockBlobClient.mockReturnValue({
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        download: jest.fn().mockResolvedValue({ readableStreamBody: Buffer.from('buffer') }),
        uploadData: jest.fn().mockResolvedValue(),
      });
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        sheet: jest.fn().mockReturnValue({
          cell: jest.fn(() => ({ value: jest.fn() })),
        }),
        outputAsync: jest.fn().mockResolvedValue(Buffer.from('excel')),
      });
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'ProcessLevel1', LabelName: 'P1' },
        { Field: 'ProcessLevel2', LabelName: 'P2' },
        { Field: 'ProcessLevel3', LabelName: 'P3' },
      ]);
      sequelize.query.mockResolvedValue([[{ name: 'ClientX' }]]);
    });
  
    it('should process error file and return filename', async () => {
      const result = await processBPHErrorFile(clientId, fileName, invalidRecords);
      expect(result).toContain('BulkUpload_Error');
    });
  
    it('should throw on blob client error', async () => {
      getBlockBlobClient.mockImplementation(() => {
        throw new Error('Blob Error');
      });
      await expect(processBPHErrorFile(clientId, fileName, invalidRecords)).rejects.toThrow('Blob Error');
    });
  });

  
  describe('templateExportv2', () => {
    const clientUId = 'client-id';
  
    beforeEach(() => {
      getBlockBlobClient.mockReturnValue({
        getContainerClient: jest.fn().mockReturnThis(),
        getBlockBlobClient: jest.fn().mockReturnThis(),
        downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('buffer')),
      });
  
      XlsxPopulate.fromDataAsync.mockResolvedValue({
        sheet: jest.fn().mockReturnValue({
          cell: jest.fn(() => ({ value: jest.fn() })),
          range: jest.fn(() => ({ value: jest.fn() })),
        }),
        outputAsync: jest.fn().mockResolvedValue(Buffer.from('result')),
      });
  
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'ProcessLevel1', LabelName: 'P1' },
        { Field: 'ProcessLevel2', LabelName: 'P2' },
        { Field: 'ProcessLevel3', LabelName: 'P3' },
      ]);
      sequelize.query.mockResolvedValue([[{ name: 'ClientX' }]]);
    });
  
    it('should generate and return template file', async () => {
      const file = await templateExportv2(clientUId);
      expect(file).toBeInstanceOf(Buffer);
    });
  
    it('should throw on blob failure', async () => {
      getBlockBlobClient.mockImplementation(() => {
        throw new Error('Failed blob');
      });
      await expect(templateExportv2(clientUId)).rejects.toThrow('Failed blob');
    });
  });

  
  describe('uploadValidation', () => {
    const validBlob = {
      getProperties: jest.fn().mockResolvedValue({ contentLength: 1024 }),
    };
    const validData = [{ Level1ID: '1', Level2ID: '2' }];
  
    it('should throw for non-CSV file', async () => {
      await expect(uploadValidation(validBlob, 'file.txt', [], [])).rejects.toThrow('Invalid file type');
    });
  
    it('should throw for file size too big', async () => {
        validBlob.getProperties.mockResolvedValue({ contentLength: 15 * 1024 * 1024 });
        await expect(
          uploadValidation(validBlob, 'file.csv', validData, [])
        ).rejects.toThrow(constant.errorMsg.SIZE); 
      });
      
  
      it('should throw for missing required columns', async () => {
        validBlob.getProperties.mockResolvedValue({ contentLength: 100 });
        const data = [{ somethingElse: 'nope' }];
        await expect(
          uploadValidation(validBlob, 'file.csv', data, [])
        ).rejects.toThrow(constant.errorMsg.InvalidTopic); 
      });
      
  
      it('should throw for invalid BPH ID match', async () => {
        validBlob.getProperties.mockResolvedValue({ contentLength: 100 });
      
        const bphRecords = [{ BusinessProcessHierarchyUId: 'existing-id' }];
        const data = [{
          [constant.BusinessProcessHierarchy_ColumnID_CSV.Level1]: 'non-matching-id',
          [constant.BusinessProcessHierarchy_ColumnID_CSV.Level2]: 'some-id',
        }];
      
        await expect(
          uploadValidation(validBlob, 'file.csv', data, bphRecords)
        ).rejects.toThrow(constant.errorMsg.InvalidCompany); 
      });
      
  });

  
  describe('validationcountresult', () => {
    it('should fall back to invalidInputJoiValidation when no match is found', () => {
        const mockErrors = [
          { 'Error Description': 'some unrecognized message' },
          { 'Error Description': 'another non-matching message' },
        ];
      
        const result = validationcountresult(mockErrors);
      
        expect(result).toHaveProperty('invalidInputJoiValidation');
        expect(result.invalidInputJoiValidation).toBe(2);
      });
  
    it('should return invalidInputJoiValidation for unmatched messages', () => {
      const mockErrors = [
        { 'Error Description': 'Some unknown error' },
      ];
      const result = validationcountresult(mockErrors);
      expect(result.invalidInputJoiValidation).toBe(1);
    });
  
    it('should return empty object if input is null', () => {
      const result = validationcountresult(null);
      expect(result).toEqual({});
    });


    it('should return counts for messages matching configured error constants', () => {
        const mockErrors = [
          { 'Error Description': 'This field is required' },
          { 'Error Description': 'Another value is required' },
        ];
      
        // Ensure that your constants are configured to check for "is required" message
        const result = validationcountresult(mockErrors);
      
        // Check that the validation count for requiredValidation is correct
        expect(result).toHaveProperty('requiredValidation');
        expect(result.requiredValidation).toBeGreaterThan(0);
      });


      it('should return counts for unmatched validation messages in validationcountresult', () => {
        const mockErrors = [
          { 'Error Description': 'Invalid field value' }, // This doesn't match any configured validation type
          { 'Error Description': 'Mandatory field is missing' }, // Also unmatched
          { 'Error Description': 'Invalid field value, Mandatory field is missing' } // Multiple unmatched errors
        ];
      
        // Call the method under test
        const result = validationcountresult(mockErrors);
      
        // Ensure that 'invalidInputJoiValidation' is counted correctly
        expect(result.invalidInputJoiValidation).toBe(3); // There should be 3 unmatched validation messages
      });
      
      
      it('should correctly count valid matches based on error constants in validationcountresult', () => {
        const mockErrors = [
          { 'Error Description': 'Mandatory field is missing' }, // Matches a configured error constant
          { 'Error Description': 'Invalid field value' }, // Matches another configured error constant
        ];
      
        // Mock the configured error constants
        jest.mock('../../utils/constants', () => ({
          ...jest.requireActual('../../utils/constants'),
          validationErrorTypebox: ['mandatoryField', 'invalidField'],
          mandatoryField: { mandatoryField: 'Mandatory field is missing' },
          invalidField: { invalidField: 'Invalid field value' }
        }));
      
        // Call the method under test
        const result = validationcountresult(mockErrors);
      
        // Ensure that the correct counts are returned
        expect(result.mandatoryField).toBe(1); // One record for 'Mandatory field is missing'
        expect(result.invalidField).toBe(1); // One record for 'Invalid field value'
      });
       

  });

  
  describe('fillEmptyAndRenameIds', () => {
    it('should fill empty IDs and rename keys correctly', () => {
      const data = [{
        ProcessLevel1: 'P1',
        ProcessLevel2: 'P2',
        ProcessLevel3: 'P3',
      }];
      const result = fillEmptyAndRenameIds(data);
      expect(result[0]).toHaveProperty('level1id');
      expect(result[0]).not.toHaveProperty('ProcessLevel1');
    });
  });

  
  describe('validateData', () => {
    it('should validate input and split valid/invalid records', async () => {
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'ProcessLevel1', LabelName: 'P1' },
        { Field: 'ProcessLevel2', LabelName: 'P2' },
        { Field: 'ProcessLevel3', LabelName: 'P3' },
      ]);
      const mockData = [{ P1: 'A', P2: 'B', P3: 'C' }];
      const result = await validateData(mockData, 'client-id');
      expect(result).toHaveProperty('validationPassedRecords');
    });
  });
  

});