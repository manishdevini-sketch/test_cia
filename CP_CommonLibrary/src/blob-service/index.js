const {
  BlobServiceClient,
  StorageSharedKeyCredential,
} = require('@azure/storage-blob')
const XlsxPopulate = require('xlsx-populate')

const CONTAINER_NAMES = {
  New: 'bulkupload-new',
  Completed: 'bulkupload-completed',
  Error: 'bulkupload-error',
  Template: 'download-template',
}

class AzureBlobService {
  #client

  /**
   * Creates an instance of AzureBlobService.
   * @param {string} accountName - Blob account name.
   * @param {string} accountKey - Blob account key.
   */
  constructor(accountName, accountKey) {
    const credential = new StorageSharedKeyCredential(accountName, accountKey)

    this.#client = new BlobServiceClient(
      `https://${accountName}.blob.core.windows.net`,
      credential
    )
  }

  /**
   * Get blob from container
   * @param {string} container - Container name to get blob from
   * @param {string} blobName - Blob name of the blob to get
   * @returns {BlockBlobClient}
   */
  getBlobFromContainer(container, blobName) {
    const containerClient = this.#client.getContainerClient(container)
    return containerClient.getBlockBlobClient(blobName)
  }

  /**
   * Move blob to the completed container
   * @param {string} fileName - Name of the new file
   * @param {BlockBlobClient} blobData - The blob data to copy from
   */
  async moveBlobToCompletedContainer(fileName, blobData) {
    const blobDataCopy = this.getBlobFromContainer(
      CONTAINER_NAMES.Completed,
      fileName
    )

    const copyResponse = await blobDataCopy.beginCopyFromURL(blobData.url)
    await copyResponse.pollUntilDone()

    if (
      copyResponse.operation.state.isCompleted &&
      !copyResponse.operation.state.error
    ) {
      await blobData.delete()
      console.log('File moved to Completed.')
    } else {
      console.error('File move failed.')
    }
  }

  /**
   * Generate error file for invalid records in error container
   * @param {string} uploadedFileName - Name of the uploaded file to generate error file name
   * @param {string} templateName - Name of the template file to generate error messages in
   * @param {Array} invalidRecords - Array of invalid records
   * @returns {Promise<string>} - Name of the error file generated
   */
  async generateErrorFileInErrorContainer(
    uploadedFileName,
    templateName,
    invalidRecords
  ) {
    const template = this.getBlobFromContainer(
      CONTAINER_NAMES.Template,
      templateName
    )

    const buffer = await template.downloadToBuffer()
    const workbook = await XlsxPopulate.fromDataAsync(buffer)
    const sheet = workbook.sheet('Template')

    invalidRecords.forEach((data, rowIndex) => {
      Object.keys(data).forEach((columnName, colIndex) => {
        sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName])
      })
    })

    const updatedBuffer = await workbook.outputAsync()

    const errorFileName = uploadedFileName.split('.')[0] + '.xlsm'
    const errorFileBlob = this.getBlobFromContainer(
      CONTAINER_NAMES.Error,
      errorFileName
    )

    await errorFileBlob.uploadData(updatedBuffer, updatedBuffer.length)

    return errorFileName
  }

  /**
   * Returns BlobServiceClient instance
   * @returns {BlobServiceClient}
   */
  getBlobClient() {
    return this.#client
  }
}

module.exports = {
  AzureBlobService,
}

