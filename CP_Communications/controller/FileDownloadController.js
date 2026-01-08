const { CustomError } = require('@cp/common/src/errors');
const sql = require('mssql');
const { executeQuery } = require('../config/mssqldatabase');
const { getBlockBlobClient } = require('../utils/blob-client');
const { CONTAINER_NAMES } = require('../config/constant');
const { replace } = require('lodash');

const resMiddlewareToHandleFile = async (context) => {
  const fileBuffer = context.res.body;
  if (Buffer.isBuffer(fileBuffer)) {
    const fileBase = replace(context.req.query.fileName, ' ', '_').split('.');
    const fileBaseName = fileBase[0];
    const fileExt = fileBase[1];
    const file = `${fileBaseName}_BulkUpload_Error.${fileExt}`;
    context.res.headers = {
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': `attachment; filename=${file}`,
    };
  }
};

const fileDownload = async (fileName, ctx) => {
  const blobService = getBlockBlobClient();
  const blobData = blobService.getContainerClient(
    CONTAINER_NAMES.Error,
    fileName,
  );

  const blockBlobCSVDownloadClient = blobData.getBlockBlobClient(fileName);

  return await blockBlobCSVDownloadClient.downloadToBuffer();
};

const fileUpload = async (jsonData, userInfoId) => {
  try {
    const query = `EXEC [usp_level04andcommsfileupload] @jsonData, @topic, @userInfoUId`;
    const parameters = [
      { name: 'jsonData', type: sql.NVarChar, value: JSON.stringify(jsonData) },
      { name: 'topic', type: sql.NVarChar, value: 'COMMUNICATION' },
      { name: 'userInfoUId', type: sql.NVarChar, value: userInfoId },
    ];

    const rs = await executeQuery(query, parameters);

    if (rs[0]?.error) {
      const jsonError = JSON.parse(rs[0]?.error);
      throw new CustomError(jsonError[0]?.message, jsonError[0]?.status, {
        success: false,
        error: jsonError[0]?.message,
      });
    }

    // Handle tabular data
    if (rs[0]?.fileProcessingDetailId) {
      return { fileProcessingDetailId: rs[0].fileProcessingDetailId };
    } else if (rs[0]?.message) {
      return { message: rs[0].message };
    }
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const fileStatus = async (projectId, userInfoId) => {
  try {
    console.log('inside fileStatus');

    const parameters = [
      { name: 'ProjectUId', type: sql.UniqueIdentifier, value: projectId },
      { name: 'topic', type: sql.NVarChar(sql.MAX), value: 'COMMUNICATION' },
      { name: 'userInfoUId', type: sql.UniqueIdentifier, value: userInfoId },
    ];
    const query = `SELECT TOP 1 * FROM FileProcessingDetail 
            WHERE ProjectUId = @ProjectUId 
            AND CreatedBy = @userInfoUId 
            AND Topic = @topic 
            ORDER BY fileprocessingdetailid DESC`;

    const rs = await executeQuery(query, parameters);
    if (rs.length === 0) {
      return null;
    }
    const resultStatus = rs[0]?.Status;

    if (
      resultStatus === 'Draft' ||
      resultStatus === 'Completed' ||
      resultStatus === 'InProgress'
    ) {
      return {
        status: resultStatus,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
        progressIndicator: rs[0]?.ProgressIndicator,
      };
    } else if (resultStatus === 'Failed') {
      return {
        status: resultStatus,
        errorFileName: rs[0]?.errorfile,
        successRecordCount: rs[0]?.SuccessRecordsCount,
        failedRecordCount: rs[0]?.FailedRecordsCount,
        fileProcessingDetailId: rs[0]?.FileProcessingDetailUId,
        progressIndicator: rs[0]?.ProgressIndicator,
      };
    }

    // return rs[0]
  } catch (error) {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  } finally {
    sql.close(); // close the connection
  }
};

module.exports = {
  fileUpload,
  fileStatus,
  fileDownload,
  resMiddlewareToHandleFile,
};
