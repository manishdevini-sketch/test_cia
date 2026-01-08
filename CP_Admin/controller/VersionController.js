const sequelize = require('../config/database')
const { Sequelize } = require('sequelize')

const { getBlockBlobClient } = require('../utils/blob-client')
const constant = require('../config/constant')

const getVersion = async (ctx) => {
    try {
        const baseQuery = `SELECT version,releaseDate FROM Version WHERE RowStatusUId='00100000-0000-0000-0000-000000000000' ORDER BY ReleaseDate DESC;`
        const results = await sequelize.query(baseQuery, {
            type: Sequelize.QueryTypes.SELECT,
        })
        // If any other generic error found
        if (results?.[0]?.[0]?.ERROR) throw new Error()

        // On Success
        const totalRecords = results?.length
        if (totalRecords > 0) {
            return results[0]
        } else {
            return null
        }
    } catch (error) {
        console.error(error)
        throw error
    }
}

const releaseNotesDownload = async (filename) => {
    try {
        // Instance of blob storage
        const blobServiceClient = getBlockBlobClient()
        // Get container client
        const containerPdfDownloadClient = blobServiceClient.getContainerClient(
            constant.CONTAINER_NAMES.ReleaseNotes
        )
        // Get block blob client
        const blockBlobPDFDownloadClient = containerPdfDownloadClient.getBlockBlobClient(filename)

        // Download PDF file to buffer
        const downloadBlockBlobResponse = await blockBlobPDFDownloadClient.download(0)
        const downloadedBuffer = await streamToBuffer(downloadBlockBlobResponse.readableStreamBody)
        // const downloadedBuffer = downloadBlockBlobResponse.readableStreamBody

        // Return the buffer
        return { fileBuffer: downloadedBuffer }
    } catch (error) {
        console.error(error)
        throw error
    }
}

// Helper function to convert stream to buffer
const streamToBuffer = async (readableStream) => {
    return new Promise((resolve, reject) => {
        const chunks = []
        readableStream.on('data', (data) => {
            chunks.push(data instanceof Buffer ? data : Buffer.from(data))
        })
        readableStream.on('end', () => {
            resolve(Buffer.concat(chunks))
        })
        readableStream.on('error', reject)
    })
}

module.exports = {
    getVersion,
    releaseNotesDownload
}