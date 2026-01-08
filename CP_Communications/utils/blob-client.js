const {
  BlobServiceClient,
  StorageSharedKeyCredential,
} = require('@azure/storage-blob');

function getBlockBlobClient() {
  const accountName = process.env.ACCOUNTNAME;
  const accountKey = process.env.ACCOUNTKEY;
  const sharedKeyCredential = new StorageSharedKeyCredential(
    accountName,
    accountKey,
  );

  return new BlobServiceClient(
    `https://${accountName}.blob.core.windows.net`,
    sharedKeyCredential,
  );
}

async function streamToBuffer(readableStream) {
  const chunks = [];
  for await (const chunk of readableStream) {
    chunks.push(chunk);
  }
  return Buffer.concat(chunks);
}

module.exports = {
  getBlockBlobClient,
  streamToBuffer,
};
