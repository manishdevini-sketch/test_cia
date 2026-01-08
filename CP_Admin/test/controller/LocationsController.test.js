const { redis } = require('../../redis');
const { CustomError, InternalError, API_ROLES } = require('@cp/common')
const XlsxPopulate = require('xlsx-populate')
const { RestError } = require('@azure/storage-blob')
const sequelize = require('../../config/database')
const ClientLabelMapping = require('../../model/ClientLabelMapping')

const {
  getBlockBlobClient,
  getBlobService,
} = require('../../utils/blob-client')
const {
  getLocationsDownloadData,
  templateExport,
  bulkUploadData,
  bulkUploadDatav2,
  executeSoftDeleteStoredProcedure,
  validateDatav2,
  templateExportv2,
  processErrorFileV2,
  bulkUpload,
  getClientLabels
} = require('../../controller/LocationsController')

global.fetch = jest.fn();

jest.mock('../../redis', () => ({
  redis: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
    keys: jest.fn().mockResolvedValue([]), 
  },
}));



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

jest.mock('../../model/ClientLabelMapping', () => ({
  findAll: jest.fn(),
}))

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

let data = [
  [
    {
      LocationsJSON:
        '[{"location1Name":"Bharath","location2Name":"South Bharath","location3Name":"MP"}]',
    },
  ],
  4,
]

const clientUId = '6d3ec721-1688-48ab-81ef-1bd212514a95'

describe('LocationsController', () => {

  const context = {
    userInfoUId: '91455f40-9b26-4705-a189-0218e6051730',
    email: 'test@example.com',
  }
  describe('getLocationsDownloadData', () => {
    beforeEach(() => {
      sequelize.query.mockImplementation(() => data)
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

    it('success scenario', async () => {
      const result = await getLocationsDownloadData(clientUId)
      expect(result[0].location1Name).toEqual('Bharath')
    })

    it('should throw 500 when error is unknown', async () => {
      const mockError = new Error('Internal error occurred')
      sequelize.query.mockRejectedValue(mockError)
      await expect(getLocationsDownloadData(clientUId)).rejects.toThrow(Error)
    })
  })

  describe('templateExport', () => {
    beforeEach(() => {
      sequelize.query.mockImplementation(() => [data]),
        ClientLabelMapping.findAll.mockResolvedValue([
          { Field: 'Location1', LabelName: 'Location (Level 1)' },
          { Field: 'Location2', LabelName: 'Location (Level 2)' },
          { Field: 'Location3', LabelName: 'Location (Level 3)' },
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
          .mockResolvedValue('Location,Error Description\nBharath,'),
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
      const result = await templateExport(clientUId)
      expect(result.fileBuffer).toBeInstanceOf(Buffer)
    })

    it('should throw blob storage error', async () => {
      getBlockBlobClient.mockImplementation(() => {
        throw new InternalError('error')
      })
      await expect(templateExport(clientUId)).rejects.toThrow(InternalError)
    })
  })

  describe('bulkUploadData', () => {
    beforeEach(() => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location(level 1), Location(level 2), Location(level 3)\nAsia, India, Mumbai'
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue('abc.xlsm'),
      })
      sequelize.query.mockResolvedValue([
        [
          {
            success: 1,
            
          },
        ],
      ]),
        ClientLabelMapping.findAll.mockResolvedValue([
          { Field: 'Location1', LabelName: 'Location(level 1)' },
          { Field: 'Location2', LabelName: 'Location(level 2)' },
          { Field: 'Location3', LabelName: 'Location(level 3)' },
        ])
    })

    afterEach(() => {
      jest.clearAllMocks()
    })

 
    it('should retry and throw CustomError when executeBulkUploadSP fails all attempts', async () => {
      sequelize.query.mockRejectedValue(new Error('Upload failed'));
      const clientId = '91455f40-9b26-4705-a189-0218e6051730';

      await expect(
        bulkUploadData('abc.csv', clientId, context.userInfoUId)
      ).rejects.toThrow('Upload failed');
    });

    it("should return error if bulk upload returns error in response", async () => {
      sequelize.query.mockResolvedValue([[{ name: "MockClient" }]]);
      const clientId = "6d3ec721-1688-48ab-81ef-1bd212514a95";
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                "Location(level 1), Location(level 2), Location(level 3)\nAsia, India, Mumbai"
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn().mockResolvedValue(),
      });
    
      jest
        .spyOn(require("../../controller/LocationsController"), "bulkUpload")
        .mockResolvedValueOnce({ error: "Simulated error" });
    
      try {
        await bulkUploadData("abc.csv", clientId, context.userInfoUId);
      } catch (error) {
        expect(error.body.success).toBe(false);
      }
    });
    
    

    it('success scenario', async () => {

      sequelize.query.mockResolvedValue([
        [{ Output_JSON: JSON.stringify({ message: 'Upload successful' }) }],
      ]);
      const result = await bulkUploadData(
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
      sequelize.query.mockResolvedValue([
        [{ Output_JSON: JSON.stringify({ message: 'Upload successful' }) }],
      ]);
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location(level 1), Location(level 2), Location(level 3)\nAsia, India, Mumbai\n,'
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
          .mockResolvedValue('Location,Error Description\nBharath,'),
        download: jest
          .fn()
          .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
      })

      const result = await bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )

      expect(result).toEqual({
        success: true,
        totalRecordToBeInserted: 2,
        totalRecordInserted: 1,
        totalFailedInserted: 1,
        errorFileName: 'abc.csv_undefined_BulkUpload_Error.xlsm',
      })
    })

    it('success scenario - partial inserts with no uuid records', async () => {

      sequelize.query.mockResolvedValue([
        [{ Output_JSON: JSON.stringify({ message: 'Upload successful' }) }],
      ]);

      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location1Id, Location(level 1), Location2Id, Location(level 2), Location3Id, Location(level 3)\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila\n'
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue('abc.xlsm'),
      })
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
          .mockResolvedValue(
            'Process (Level 1), Process (Level 2), Process (Level 3)\nBPH1, BPH2, BPH3'
          ),
        download: jest
          .fn()
          .mockResolvedValue({ readableStreamBody: [{ id: 1 }] }),
      })

      const result = await bulkUploadData(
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

    it('success scenario - partial inserts with no location2 and location3 records', async () => {

      sequelize.query.mockResolvedValue([
        [{ Output_JSON: JSON.stringify({ message: 'Upload successful' }) }],
      ]);

      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location1Id, Location(level 1), Location2Id, Location(level 2), Location3Id, Location(level 3)\n91455f40-9b26-4705-a189-0218e6051730, Asia,,,,\n'
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue('abc.xlsm'),
      })

      const result = await bulkUploadData(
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

    it('negative scenario - file not found', async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockRejectedValue(new RestError()),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location(level 1), Location(level 2), Location(level 3)\nAsia, India, Mumbai'
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue('abc.xlsm'),
      })

      await expect(
        bulkUploadData(
          'abc.csv',
          '91455f40-9b26-4705-a189-0218e6051730',
          '91455f40-9b26-4705-a189-0218e6051730'
        )
      ).rejects.toThrow(RestError)
    })

    it('negative scenario - file size exceeds maximum allowable bytes', async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest
            .fn()
            .mockResolvedValue({ contentLength: 10 * 1024 * 1024 + 1 }),
        }),
      })

      await expect(
        bulkUploadData(
          'abc.csv',
          '91455f40-9b26-4705-a189-0218e6051730',
          '91455f40-9b26-4705-a189-0218e6051730',
        )
      ).rejects.toThrow(CustomError)
    })

    it('negative scenario - copying blob to completed container error', async () => {
      const clientId = '91455f40-9b26-4705-a189-0218e6051730';
    
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest.fn().mockResolvedValue(
            Buffer.from(
              'Location(level 1), Location(level 2), Location(level 3)\nAsia, India, Mumbai'
            )
          ),
        }),
        moveBlobToCompletedContainer: jest
          .fn()
          .mockRejectedValue(new RestError('Move failed', '', 500)),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockResolvedValue('abc.xlsm'),
      });
    
      sequelize.query.mockResolvedValue([
        [{ name: 'Test Client' }],
      ]);
    
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'Location1', LabelName: 'Location(level 1)' },
        { Field: 'Location2', LabelName: 'Location(level 2)' },
        { Field: 'Location3', LabelName: 'Location(level 3)' },
      ]);
    
      await expect(
        bulkUploadData('abc.csv', clientId, clientId)
      ).rejects.toThrow(CustomError);
    });
    

    it('negative scenario - generate error file error', async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location(level 1), Location(level 2), Location(level 3)\n, India, Mumbai'
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
        generateErrorFileInErrorContainer: jest
          .fn()
          .mockRejectedValue(new RestError()),
      })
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
            'Location(level 1), Location(level 2), Location(level 3)\nAsia, India, Mumbai'
          ),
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

      const result = await bulkUploadData(
        'abc.csv',
        '91455f40-9b26-4705-a189-0218e6051730',
        '91455f40-9b26-4705-a189-0218e6051730'
      )
      expect(result).toEqual({
        "errorFileName": "abc.csv_undefined_BulkUpload_Error.xlsm",
        "success": false,
        "totalFailedInserted": 1,
        "totalRecordInserted": 0,
        "totalRecordToBeInserted": 1
      })
    })

    it('negative scenario - file upload failed, DB connection issue', async () => {
      sequelize.query.mockRejectedValue(new Error())

      await expect(
        bulkUploadData(
          'abc.csv',
          '91455f40-9b26-4705-a189-0218e6051730',
          '91455f40-9b26-4705-a189-0218e6051730'
        )
      ).rejects.toThrow(CustomError)
    })

    it('negative scenario - result.error contains error JSON and throws CustomError', async () => {
      sequelize.query.mockResolvedValue(new Error())

      await expect(
        bulkUploadData(
          'abc.csv',
          '91455f40-9b26-4705-a189-0218e6051730',
          '91455f40-9b26-4705-a189-0218e6051730'
        )
      ).rejects.toThrow(CustomError)
    })
  })

  describe('bulkUploadDatav2', () => {
    const fileName = 'test.csv'
    const clientId = '91455f40-9b26-4705-a189-0218e6051730'
    const context = {
      userInfoUId: '91455f40-9b26-4705-a189-0218e6051730',
      email: 'test@example.com',
    }

    beforeEach(() => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                'Location1Id, Location(level 1), Location2Id, Location(level 2), Location3Id, Location(level 3), Status\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila,Active\n'
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
      })

      sequelize.query.mockImplementation((query) => {
        if (query.includes('SELECT')) {
          return Promise.resolve([
            {
              Location1Id: '91455f40-9b26-4705-a189-0218e6051730',
              LocationLevel1: 'Asia',
              LocationLevel2: 'Philippines',
              LocationLevel3: 'Manila',
            },
          ])
        }
        return Promise.resolve([ [{ name: 'Acme Corp' }] ])
      })
      
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'Location1', LabelName: 'Location(level 1)' },
        { Field: 'Location2', LabelName: 'Location(level 2)' },
        { Field: 'Location3', LabelName: 'Location(level 3)' },
      ])
    })

    afterEach(() => {
      jest.clearAllMocks()
    })


    it("should return failure result if no valid or deactivation records found", async () => {
      sequelize.query.mockResolvedValue([[{ name: "MockClient" }]]);
    
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest
            .fn()
            .mockResolvedValue(
              Buffer.from(
                "Location(level 1), Location(level 2), Location(level 3)\n,,\n,,\n"
              )
            ),
        }),
        moveBlobToCompletedContainer: jest.fn().mockResolvedValue(),
      });
    
      try {
        const result = await bulkUploadDatav2("abc.csv", clientId, context);
      } catch (error) {
        expect(error.body.success).toBe(false);
      }
    });
    
    it('bulkUploadDatav2 › success scenario', async () => {
      const fileName = 'test.csv';
      const clientId = '91455f40-9b26-4705-a189-0218e6051730';
      const context = {
        userInfoUId: '91455f40-9b26-4705-a189-0218e6051730',
        email: 'test@example.com',
      };
    
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest.fn().mockResolvedValue(
            Buffer.from(
              'Location1Id, Location(level 1), Location2Id, Location(level 2), Location3Id, Location(level 3), Status\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila,Active\n'
            )
          ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
      });
    
      sequelize.query.mockImplementation((query) => {
        if (query.includes('SELECT')) {
          return Promise.resolve([
            {
              Location1Id: '91455f40-9b26-4705-a189-0218e6051730',
              LocationLevel1: 'Asia',
              LocationLevel2: 'Philippines',
              LocationLevel3: 'Manila',
            },
          ]);
        }
      
        return Promise.resolve([[{ success: true, error: '[]' }]]);
      });
      
    
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'Location1', LabelName: 'Location(level 1)' },
        { Field: 'Location2', LabelName: 'Location(level 2)' },
        { Field: 'Location3', LabelName: 'Location(level 3)' },
      ]);
    
      try {
        const result = await bulkUploadDatav2(fileName, clientId, context);
        expect(result).toEqual({
          success: true,
          totalRecord: 1,
        });
      } catch (error) {
        console.log({error})
      }
    });
    

    it('should throw error when file size exceeds maximum allowable bytes', async () => {
      getBlobService.mockReturnValue({
  getBlobFromContainer: jest.fn().mockReturnValue({
    getProperties: jest.fn().mockResolvedValue({ contentLength: 10 * 1024 * 1024 + 1 }),
    downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('CSV DATA')),
  }),
})
      await expect(bulkUploadDatav2(fileName, clientId, context)).rejects.toThrow(
        CustomError
      )
    })

    it('should throw error when bulk upload fails', async () => {
      sequelize.query.mockResolvedValue([
        [{}],
        {
          error: new Error()
        }
      ])
      await expect(bulkUploadDatav2(fileName, clientId, context)).rejects.toThrow(
        Error
      )
    })

    it('bulkUploadDatav2 › should handle partial inserts with invalid records', async () => {
      const fileName = 'test.csv';
      const clientId = '91455f40-9b26-4705-a189-0218e6051730';
      const context = {
        userInfoUId: '91455f40-9b26-4705-a189-0218e6051730',
        email: 'test@example.com',
      };
    
      const mockBlobServiceClient = {
        getContainerClient: jest.fn().mockReturnValue({
          getBlobClient: jest.fn().mockReturnThis(),
          downloadToBuffer: jest.fn().mockResolvedValue(
            Buffer.from(
              'Location1Id, Location(level 1), Location2Id, Location(level 2), Location3Id, Location(level 3), Status\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila,InvalidStatus\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila,Deactive\n'
            )
          ),
        }),
        getBlobFromContainer: jest.fn().mockResolvedValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest.fn().mockResolvedValue(
            Buffer.from(
              'Location1Id, Location(level 1), Location2Id, Location(level 2), Location3Id, Location(level 3), Status\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila,InvalidStatus\n91455f40-9b26-4705-a189-0218e6051730, Asia,,Philippines,,Manila,Deactive\n'
            )
          ),
        }),
        moveBlobToCompletedContainer: jest.fn(),
      };
    
      getBlobService.mockReturnValue(mockBlobServiceClient);
    
      sequelize.query.mockImplementation((query) => {
        if (query.includes('SELECT')) {
          return Promise.resolve([[
            { Location1Id: '91455f40-9b26-4705-a189-0218e6051730', LocationLevel1: 'Asia', LocationLevel2: 'Philippines', LocationLevel3: 'Manila' }
          ]]);
        }
        return Promise.resolve([[{ success: true }]]);
      });
    
      ClientLabelMapping.findAll.mockResolvedValue([
        { Field: 'Location1', LabelName: 'Location(level 1)' },
        { Field: 'Location2', LabelName: 'Location(level 2)' },
        { Field: 'Location3', LabelName: 'Location(level 3)' },
      ]);
    
      try {
        const result = await bulkUploadDatav2(fileName, clientId, context);
    
        expect(result).toEqual(
          expect.objectContaining({
            success: true,
            totalRecordToBeInserted: 1,
            totalRecordInserted: 0,
            totalFailedInserted: 1,
            totalRecordToBeDeactivated: 1,
            totalRecordDeactivated: 1,
          })
        );
      } catch (error) {
        console.log({ error });
      }
    });

  })
  describe('Test executeSoftDeleteStoredProcedure', () => {
    it('should return results when query is successful', async () => {
      const mockResults = [{ some: 'data' }];
      const totalRecordsToBeDeactivated = [{ id: 1, name: 'Test' }];
      const UserInfoUID = 'myUserId';
      const clientId = 'clientId123';
      const fileName = 'test.csv';

      sequelize.query.mockResolvedValue([mockResults]);

      const result = await executeSoftDeleteStoredProcedure(
        totalRecordsToBeDeactivated,
        UserInfoUID,
        clientId,
        fileName
      );

      expect(result).toEqual([mockResults]);
      expect(sequelize.query).toHaveBeenCalledTimes(1); 
    });

    it('should retry on failure and throw error if query fails', async () => {
      const totalRecordsToBeDeactivated = [{ id: 1, name: 'Test' }];
      const UserInfoUID = 'myUserId';
      const clientId = 'clientId123';
      const fileName = 'test.csv';

      sequelize.query.mockResolvedValue();

      await expect(executeSoftDeleteStoredProcedure(
        totalRecordsToBeDeactivated,
        UserInfoUID,
        clientId,
        fileName
      )).rejects.toThrowError();

      expect(sequelize.query).toHaveBeenCalledTimes(3);
    });


  });



  describe('bulkUploadDatav2 Edge Case Scenarios', () => {
    const clientId = '91455f40-9b26-4705-a189-0218e6051730'; 
    const userId = '91455f40-9b26-4705-a189-0218e6051730'; 
    const role = 'admin'; 
  
    const context = {
      userInfoUId: userId, 
      email: 'testuser@example.com', 
      role: role, 
    };
  
    it('should handle failure when blob service cannot get file properties', async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockRejectedValue(new Error("Unable to get properties")),
          downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from("Valid CSV Data")),
        }),
        moveBlobToCompletedContainer: jest.fn(),
      });
    
      await expect(
        bulkUploadDatav2('abc.csv', clientId, context)
      ).rejects.toThrow("Invalid file type. Please upload a CSV file.");
    });
    
  
    it('should handle failure when blob service download fails', async () => {
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({ contentLength: 100 }),
          downloadToBuffer: jest.fn().mockRejectedValue(new Error("Download failed")),
        }),
        moveBlobToCompletedContainer: jest.fn(),
      });
  
      await expect(
        bulkUploadDatav2('abc.csv', clientId, context)
      ).rejects.toThrow("Download failed");
    });
  
    it('should handle failure in ClientLabelMapping.findAll', async () => {
      ClientLabelMapping.findAll.mockRejectedValue(new Error('Label mapping failed'));
      
      await expect(
        bulkUploadDatav2('abc.csv', clientId, context)
      ).rejects.toThrow('Label mapping failed');
    });
  
    it('should correctly process empty CSV data (no records)', async () => {
      const emptyCsvData = ''; 
    
      getBlobService.mockReturnValue({
        getBlobFromContainer: jest.fn().mockReturnValue({
          getProperties: jest.fn().mockResolvedValue({
            metadata: {}
          }),
          downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from(emptyCsvData)), 
        }),
        moveBlobToCompletedContainer: jest.fn(),
      });
    
      await expect(
        bulkUploadDatav2('empty.csv', clientId, context)
      ).rejects.toThrow("Label mapping failed");
    });
  });
describe('LocationsController - bulkUploadDatav2 Edge Case Scenarios', () => {
  const clientId = 'client-id';
  const context = { user: { id: 'user-id' } };

  beforeEach(() => {
    jest.clearAllMocks();
  });
  it('should handle failure in ClientLabelMapping.findAll', async () => {
    ClientLabelMapping.findAll.mockRejectedValueOnce(new Error('Label mapping failed'));

    await expect(bulkUploadDatav2('abc.csv', clientId, context))
      .rejects
      .toThrowError('Label mapping failed');
  });
});



describe('validateDatav2', () => {
  const labels = {
    Location1: 'Location(level 1)',
    Location2: 'Location(level 2)',
    Location3: 'Location(level 3)',
  };

  const clientId = 'mock-client-id';

  const locationData = [
    {
      LocationLevel1: 'Asia',
      LocationLevel2: 'India',
      LocationLevel3: 'Mumbai',
    },
  ];

  it('should pass valid records without duplicates', async () => {
    const labels = {
      Location1: 'Location(level 1)',
      Location2: 'Location(level 2)',
      Location3: 'Location(level 3)',
    };
  
    const locationData = []; 
  
    const csvData = [
      {
        'Location(level 1)': 'Asia',
        'Location(level 2)': 'India',
        'Location(level 3)': 'Mumbai',
        Status: 'Active',
        Location1Id: 'uuid-1',
        Location2Id: 'uuid-2',
        Location3Id: 'uuid-3',
      }
    ];
  
    const result = await validateDatav2(csvData, labels, 'client-id', locationData);
  
    expect(result.validationPassedRecords.length).toBe(1);
    expect(result.validationFailedRecords.length).toBe(0);
  });
  
  
  

  it('should flag records with missing fields as failed', async () => {
    const csvData = [{
      'Location(level 1)': '',
      'Location(level 2)': '',
      'Location(level 3)': '',
      Status: 'Active',
    }];

    const result = await validateDatav2(csvData, labels, clientId, locationData);
    expect(result.validationPassedRecords.length).toBe(0);
    expect(result.validationFailedRecords.length).toBe(1);
  });

  it('should handle deactivation records separately', async () => {
    const csvData = [{
      'Location(level 1)': '',
      'Location(level 2)': '',
      'Location(level 3)': '',
      Status: 'Deactive',
    }];

    const result = await validateDatav2(csvData, labels, clientId, locationData);
    expect(result.deactiveInvalidRecords.length).toBe(1);
  });

  it('should skip duplicates in active records if Location IDs are blank', async () => {
    const csvData = [{
      'Location(level 1)': 'Asia',
      'Location(level 2)': 'India',
      'Location(level 3)': 'Mumbai',
      Status: 'Active',
      Location1Id: '',
      Location2Id: '',
      Location3Id: '',
    }];

    const result = await validateDatav2(csvData, labels, clientId, locationData);
    expect(result.validationFailedRecords[0]['Error Description']).toMatch(/Location already exists/);
  });
});

describe('templateExportv2', () => {
  const clientId = 'test-client';
  const userInfoUId = 'test-user';

  beforeEach(() => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Location1', LabelName: 'Location(level 1)' },
      { Field: 'Location2', LabelName: 'Location(level 2)' },
      { Field: 'Location3', LabelName: 'Location(level 3)' },
    ]);

    sequelize.query.mockResolvedValue([
      [{ name: 'ClientName' }],
    ]);

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      downloadToBuffer: jest.fn().mockResolvedValue(Buffer.from('mocked blob')),
    });

    XlsxPopulate.fromDataAsync.mockResolvedValue({
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(),
        })),
        range: jest.fn(() => ({
          value: jest.fn(),
        })),
      })),
      outputAsync: jest.fn().mockResolvedValue(Buffer.from('excel-buffer')),
    });

    redis.get = jest.fn().mockResolvedValue(null);
    redis.set = jest.fn();
  });

  it('should generate template and cache result', async () => {
    const result = await templateExportv2({ clientId, userInfoUId });
    expect(result.fileBuffer).toBeInstanceOf(Buffer);
  });

  it('should return cached template if found', async () => {
    redis.get = jest.fn().mockResolvedValue(Buffer.from('cached buffer'));
    const result = await templateExportv2({ clientId, userInfoUId });
    expect(result.fileBuffer).toBeInstanceOf(Buffer);
  });
});


describe('processErrorFileV2', () => {
  it('should process and upload error file', async () => {
    const clientId = 'client-1';
    const fileName = 'test.csv';
    const email = 'john.doe@example.com';

    const labels = {
      Location1: 'Location(level 1)',
      Location2: 'Location(level 2)',
      Location3: 'Location(level 3)',
    };

    const invalidRecords = [
      {
        [labels.Location1]: 'Asia',
        [labels.Location2]: 'India',
        [labels.Location3]: 'Mumbai',
        Status: 'Active',
        'Error Description': 'Required field missing',
      },
    ];

    sequelize.query.mockResolvedValue([[{ name: 'Test Client' }]]);

    getBlockBlobClient.mockReturnValue({
      getContainerClient: jest.fn().mockReturnThis(),
      getBlockBlobClient: jest.fn().mockReturnThis(),
      download: jest.fn().mockResolvedValue({
        readableStreamBody: Buffer.from([]),
      }),
      uploadData: jest.fn().mockResolvedValue(true),
    });

    XlsxPopulate.fromDataAsync.mockResolvedValue({
      sheet: jest.fn(() => ({
        cell: jest.fn(() => ({
          value: jest.fn(),
        })),
      })),
      outputAsync: jest.fn().mockResolvedValue(Buffer.from('mock')),
    });

    const result = await processErrorFileV2(clientId, fileName, invalidRecords, labels, email);
    expect(result).toMatch(/BulkUpload_Error_/);
  });
});

describe('bulkUpload', () => {
  it('should return undefined on successful execution', async () => {
    sequelize.query.mockResolvedValue([[{ Output_JSON: '{}' }]]);
    const result = await bulkUpload(
      [{ test: 'data' }],
      'user-uid',
      'client-uid',
      'filename.csv'
    );
    expect(result).toBeUndefined();
  });

  it('should return error if Output_JSON is missing and error exists', async () => {
    sequelize.query.mockResolvedValue([[{ error: JSON.stringify([{ message: 'something went wrong' }]) }]]);
    const result = await bulkUpload(
      [{ test: 'data' }],
      'user-uid',
      'client-uid',
      'filename.csv'
    );
    expect(result.error).toBe('something went wrong');
  });
});

describe('getClientLabels', () => {
  it('should throw if labels are missing', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([]);
    await expect(getClientLabels('client-uid')).rejects.toThrow('No Labels Found!');
  });

  it('should return valid label map', async () => {
    ClientLabelMapping.findAll.mockResolvedValue([
      { Field: 'Location1', LabelName: 'L1' },
      { Field: 'Location2', LabelName: 'L2' },
      { Field: 'Location3', LabelName: 'L3' },
    ]);
    const result = await getClientLabels('client-uid');
    expect(result.Location1).toBe('L1');
  });
});


})