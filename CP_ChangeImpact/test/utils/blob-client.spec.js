const { BlobServiceClient } = require('@azure/storage-blob')
const { AzureBlobService } = require('@cp/common')
const {
  getBlockBlobClient,
  getBlobService,
} = require('../../utils/blob-client')
const { streamToBuffer } = require('../../utils/blob-client')

jest.mock('@cp/common', () => ({
  AzureBlobService: jest.fn(),
}))

describe('getBlockBlobClient', () => {
  it('should return an instance of BlobServiceClient', () => {
    process.env.ACCOUNTNAME = 'ACCOUNTNAME'
    process.env.ACCOUNTKEY = 'ACCOUNTKEY'

    const result = getBlockBlobClient()
    expect(result).toBeInstanceOf(BlobServiceClient)
  })
})

describe('streamToBuffer', () => {
  it('should convert a readable stream to a buffer', async () => {
    // Create a mock readable stream for testing
    const readableStream = {
      [Symbol.asyncIterator]: () => ({
        next: () => Promise.resolve({ done: true }),
      }),
    }
    const result = await streamToBuffer(readableStream)
    expect(result).toBeInstanceOf(Buffer)
  })
})

describe('getBlobService', () => {
  it('should return an instance of AzureBlobService', async () => {
    const result = await getBlobService()
    expect(result).toBeInstanceOf(AzureBlobService)
  })
})
