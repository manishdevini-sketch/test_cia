const { AzureBlobService } = require('../../../src/blob-service')
const { BlobServiceClient } = require('@azure/storage-blob')
const XlsxPopulate = require('xlsx-populate')

jest.mock('@azure/storage-blob')
jest.mock('xlsx-populate')

describe('AzureBlobService', () => {
  let blobService
  let mockBeginCopyFromURL
  let mockUploadData
  let mockBlockBlobClient
  let mockContainerClient
  let mockBlobServiceClient

  beforeAll(() => {
    mockBeginCopyFromURL = {
      pollUntilDone: jest.fn(),
      operation: {
        state: {
          isCompleted: true,
        },
      },
    }
    mockUploadData = jest.fn()
    mockBlockBlobClient = {
      beginCopyFromURL: jest.fn().mockReturnValue(mockBeginCopyFromURL),
      downloadToBuffer: jest.fn().mockReturnValue(Buffer.from('sample-data')),
      uploadData: jest.fn().mockReturnValue(mockUploadData),
    }
    mockContainerClient = {
      getBlockBlobClient: jest.fn().mockReturnValue(mockBlockBlobClient),
    }
    mockBlobServiceClient = {
      getContainerClient: jest.fn().mockReturnValue(mockContainerClient),
    }
    BlobServiceClient.mockImplementation(() => mockBlobServiceClient)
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
    blobService = new AzureBlobService('testAccountName', 'testAccountKey')
  })

  beforeEach(() => {
    jest.clearAllMocks()
  })

  test('should be an instance of AzureBlobService', () => {
    expect(blobService).toBeInstanceOf(AzureBlobService)
  })

  test('should have getBlobFromContainer method', () => {
    expect(typeof blobService.getBlobFromContainer).toBe('function')
  })

  test('should have moveBlobToCompletedContainer method', () => {
    expect(typeof blobService.moveBlobToCompletedContainer).toBe('function')
  })

  test('should have generateErrorFileInErrorContainer method', () => {
    expect(typeof blobService.generateErrorFileInErrorContainer).toBe(
      'function'
    )
  })

  test('should have getBlobClient method', () => {
    expect(typeof blobService.getBlobClient).toBe('function')
  })

  test('should get a Blob from a container', async () => {
    const container = 'sample-container'
    const blobName = 'sample-blob-name'
    blobService.getBlobFromContainer(container, blobName)

    expect.assertions(2)
    expect(mockBlobServiceClient.getContainerClient).toHaveBeenCalledWith(
      container
    )
    expect(mockContainerClient.getBlockBlobClient).toHaveBeenCalledWith(
      blobName
    )
  })

  test('should copy blob to completed container', async () => {
    const fileName = 'sample-file.csv'
    const blobData = {
      url: 'url',
      delete: jest.fn(),
    }

    await blobService.moveBlobToCompletedContainer(fileName, blobData)

    expect.assertions(3)
    expect(mockBlockBlobClient.beginCopyFromURL).toHaveBeenCalledWith(
      blobData.url
    )
    expect(mockBeginCopyFromURL.pollUntilDone).toHaveBeenCalled()
    expect(blobData.delete).toHaveBeenCalled()
  })

  test('should log error when copying blob fails', async () => {
    const fileName = 'sample-file.csv'
    const blobData = {
      url: 'url',
      delete: jest.fn(),
    }
    mockBeginCopyFromURL.operation = {
      state: {
        isCompleted: false,
        error: {},
      },
    }

    await blobService.moveBlobToCompletedContainer(fileName, blobData)

    expect.assertions(3)
    expect(mockBlockBlobClient.beginCopyFromURL).toHaveBeenCalledWith(
      blobData.url
    )
    expect(mockBeginCopyFromURL.pollUntilDone).toHaveBeenCalled()
    expect(blobData.delete).not.toHaveBeenCalled()
  })

  test('should generate an error file for invalid records', async () => {
    const uploadedFileName = 'sample-file-name.csv'
    const templateName = 'sample-template-name.xlsx'
    const invalidRecords = [{ sample: 'error' }]

    const result = await blobService.generateErrorFileInErrorContainer(
      uploadedFileName,
      templateName,
      invalidRecords
    )

    expect.assertions(3)
    expect(mockBlockBlobClient.downloadToBuffer).toHaveBeenCalled()
    expect(mockBlockBlobClient.uploadData).toHaveBeenCalled()
    expect(result).toEqual('sample-file-name.xlsm')
  })

  test('should return an instance of BlobServiceClient', async () => {
    const result = blobService.getBlobClient()
    expect.assertions(1)
    expect(result).toHaveProperty('getContainerClient')
  })
})

