const sequelize = require('../../config/database')
const constant = require('../../config/constant')
const { Readable } = require('stream')
const { getVersion, releaseNotesDownload } = require('../../controller/VersionController')
const { getBlockBlobClient } = require('../../utils/blob-client')

//jest.mock('../../config/database')
jest.mock('../../utils/blob-client')
jest.mock('../../config/database', () => require('../../config/mockSequelize'))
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

describe('VersionController', () => {
    describe('getVersion', () => {
        it('should return the latest version when records are found', async () => {
            const mockResults = [
                { version: '1.0.0', releaseDate: '2023-01-01' }
            ]
            sequelize.query.mockResolvedValue(mockResults)

            const result = await getVersion()

            expect(result).toEqual(mockResults[0])
        })

        it('should return null when no records are found', async () => {
            const mockResults = []
            sequelize.query.mockResolvedValue(mockResults)

            const result = await getVersion()

            expect(result).toBeNull()
        })

        it('should throw an error when a generic error occurs', async () => {
            sequelize.query.mockRejectedValue(new Error('Database error'))

            await expect(getVersion()).rejects.toThrow('Database error')
        })
    })

    describe('releaseNotesDownload', () => {
        it('should return the file buffer when download is successful', async () => {
            const mockBuffer = Buffer.from('mock file content')
            const mockStream = new Readable()
            mockStream.push(mockBuffer)
            mockStream.push(null)

            const mockBlobClient = {
                getContainerClient: jest.fn().mockReturnThis(),
                getBlockBlobClient: jest.fn().mockReturnThis(),
                download: jest.fn().mockResolvedValue({ readableStreamBody: mockStream })
            }
            getBlockBlobClient.mockReturnValue(mockBlobClient)

            const result = await releaseNotesDownload('test.pdf')

            expect(result.fileBuffer).toEqual(mockBuffer)
        })

        it('should throw an error when download fails', async () => {
            const mockBlobClient = {
                getContainerClient: jest.fn().mockReturnThis(),
                getBlockBlobClient: jest.fn().mockReturnThis(),
                download: jest.fn().mockRejectedValue(new Error('Download error'))
            }
            getBlockBlobClient.mockReturnValue(mockBlobClient)

            await expect(releaseNotesDownload('test.pdf')).rejects.toThrow('Download error')
        })
    })
})