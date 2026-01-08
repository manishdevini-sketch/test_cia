
const {
  bulkUploadDataBlobScheduler,
} = require('../controller/CommunicationUploadController')

module.exports = async function (context, myBlob) {
  console.log('triggered blob-bulk-upload-post');
  const fileName = context.bindingData.name;
  console.log('fileName:', fileName);
  console.time('bulkUploadDataBlobScheduler');
   await bulkUploadDataBlobScheduler(context, fileName);
  console.timeEnd('bulkUploadDataBlobScheduler');

}

