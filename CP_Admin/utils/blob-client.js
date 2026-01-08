const {
  BlobServiceClient,
  StorageSharedKeyCredential,
} = require('@azure/storage-blob')
const { AzureBlobService } = require('@cp/common')
const appSettings = require('../appsettings.json')

function getBlockBlobClient() {
  const accountName = process.env.ACCOUNTNAME || appSettings.Values.ACCOUNTNAME
  const accountKey = process.env.ACCOUNTKEY || appSettings.Values.ACCOUNTKEY
  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey
  )

  return new BlobServiceClient(
    `https://${accountName}.blob.core.windows.net`,
    sharedKeyCredential
  )
}

async function streamToBuffer(readableStream) {
  const chunks = []
  for await (const chunk of readableStream) {
    chunks.push(chunk)
  }
  return Buffer.concat(chunks)
}

const blobService = new AzureBlobService(
  process.env.ACCOUNTNAME || appSettings.Values.ACCOUNTNAME,
  process.env.ACCOUNTKEY || appSettings.Values.ACCOUNTKEY
)

function getBlobService() {
  return blobService
}

module.exports = {
  getBlockBlobClient,
  streamToBuffer,
  getBlobService,
}
