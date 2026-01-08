const sequelize = require('../config/database');
const constant = require('../config/constant');
const {
  getBlockBlobClient,
  getBlobService,
} = require('../utils/blob-client')
const { CustomError } = require('@cp/common/src/errors');
const mssqlDB = require('../config/mssqldatabase');
const sql = require('mssql');
const { HttpStatusCodes } = require('@cp/common')
const csvtojson = require('csvtojson')
 
const { Sequelize} = require('sequelize');
const config = require('../config');


const addFileDetails = async (fileName, clientId, projectId, userInfoUId) => {
  const blobServiceClient = getBlockBlobClient();
  const containercsvDownloadClient = blobServiceClient.getContainerClient(
    constant.CONTAINER_NAMES.New
  );
  const blockBlobCSVDownloadClient =
    containercsvDownloadClient.getBlockBlobClient(fileName);
  const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

  const blobSizeInBytes = blobData.length;
  const maxSizeInBytes = 100 * 1024 * 1024;
  
  if (blobSizeInBytes > maxSizeInBytes) {
    throw new CustomError('File size exceeds 100 MB', 400, {
      success: false,
      error: constant.errorMsg.SIZE
    });
  }

  const isCompleted = await sequelize.query(
    `Select top 1 * from cifileprocessingdetail where ProjectUId=:projectId and status!='Completed' and status != 'Failed' and status != 'Seen' and CreatedBy=:userInfoUId`,
    {
      replacements: { projectId, userInfoUId },
      type: sequelize.QueryTypes.RAW
    }
  )
  const errorMsg = `The file is already present in ${isCompleted[0][0]?.Status} status. Please wait while we process the existing file.`
  if (isCompleted[0]?.length == 0) {
    const request = await mssqlDB.getRequest(); // Get the request object
    request.input('projectUId', sql.UniqueIdentifier, projectId);
    request.input('clientUId', sql.UniqueIdentifier, clientId);
    request.input('UserInfoUId', sql.UniqueIdentifier, userInfoUId);
    request.input('FileName', sql.NVarChar(255), fileName);
    
    // Execute the stored procedure
    const results = await request.execute('[usp_insertchangeimpactfiledetails]');
    
    if (!results?.[0]?.[0]?.error) {
      return results
    }
  } else {
    throw new CustomError(errorMsg, 422, {
      success: false,
      error: errorMsg
    });
  }
};

const fileUploadStatus = async (projectId, context) => {
  try {
    const query = `
      SELECT TOP 1 * 
      FROM CIFileProcessingDetail 
      WHERE ProjectUId = @projectId AND CreatedBy = @userInfoUId 
      ORDER BY fileprocessingdetailid DESC
    `;

    const parameters = [
      { name: 'projectId', value: projectId, type: sql.VarChar },
      { name: 'userInfoUId', value: context.userInfoUId, type: sql.VarChar }
    ];

    const uploadStatus = await mssqlDB.executeQuery(query, parameters);

    if (!uploadStatus || uploadStatus.length === 0) {
      throw new CustomError('No files associated with the project.', 404, {
        success: false,
        error: 'No files associated with the project.'
      });
    }

    const response = {
      fileProcessingDetailId: null,
      fileName: null,
      status: uploadStatus[0]?.Status,
      progressIndicator: uploadStatus[0]?.ProgressIndicator,
      errorMessage: null
    };

    if (
      uploadStatus[0].Status === 'Completed' ||
      uploadStatus[0].Status === 'InProgress' ||
      uploadStatus[0].Status === 'Draft' ||
      uploadStatus[0].Status === 'Processing' ||
      uploadStatus[0].Status === 'ReadyForUpload'
    ) {
      response.fileProcessingDetailId = uploadStatus[0].FileProcessingDetailUId;
      response.totalRecords = uploadStatus[0]?.TotalNumberOfRecords;
    } else if (uploadStatus[0].Status === 'Failed') {
      const checkSPErrorTypeQuery = `
        SELECT * 
        FROM ChangeImpactIntermediate 
        WHERE ProjectUId = @projectId AND isValidRecord = 'N' AND isSPError = 'Y'
      `;

      const checkSPErrorTypeParameters = [
        { name: 'projectId', value: projectId, type: sql.VarChar }
      ];

      const checkSPErrorType = await mssqlDB.executeQuery(
        checkSPErrorTypeQuery, 
        checkSPErrorTypeParameters
      );

      if (checkSPErrorType && checkSPErrorType.length > 0) {
        response.errorMessage = checkSPErrorType[0].ErrorDescription;
      } else {
        response.fileProcessingDetailId = uploadStatus[0].FileProcessingDetailUId;
        response.fileName = uploadStatus[0].FileName;
        response.successRecordCount = uploadStatus[0].SuccessRecordsCount;
        response.failedRecordCount = uploadStatus[0].FailedRecordsCount;
      }
    }
    
    return response;
  } catch (error) {
    console.error('Error in fileUploadStatus:', error);
    throw error;
  }
};

const updateFileProcessingDetailStatus = async (
  fileProcessingDetailUId,
  fileStatus,
  topic
) => {
  let tableName = '';
  let query = '';

  if (topic === 'CHANGEIMPACT') {
    tableName = 'CIFileProcessingDetail';
  } else if (topic === 'STAKEHOLDER' || topic === 'COMMUNICATION') {
    tableName = 'FileProcessingDetail';
  } else {
    throw new Error('Invalid topic provided');
  }

  query = `
    UPDATE ${tableName}
    SET Status = @fileStatus, ModifiedOn = GETDATE()
    WHERE FileProcessingDetailUId = @fileProcessingDetailUId
  `;

  const parameters = [
    { name: 'fileStatus', value: fileStatus, type: sql.NVarChar },
    { name: 'fileProcessingDetailUId', value: fileProcessingDetailUId, type: sql.UniqueIdentifier }
  ];

  try {
    const result = await mssqlDB.executeQuery(query, parameters);
    console.log("---------------------result check ----------------", result);
    return { success: true }; // Indicate that the update query was executed successfully
  } catch (error) {
    console.error("Error updating file processing detail status:", error);
    return { success: false, error: error.message }; // Indicate that the update query failed
  }
};

const addFileDetailsV2 = async (fileName, clientId, projectId, userInfoUId) => {
  const blobService = getBlobService()
  const blobData = blobService.getBlobFromContainer(
    constant.CONTAINER_NAMES.New,
    fileName
  )

  const csvString = (await blobData.downloadToBuffer()).toString()
  const csvData = await csvtojson({
    noheader: false,
    headers: null,
    delimiter: ',',
  }).fromString(csvString)
  const filteredCsvData = csvData.filter(obj =>
    !Object.values(obj).every(value => value === '' || value === null)
  );
 const csvDataWithUID = addUIDToCsvData(
    filteredCsvData,
    projectId
  )
const updatedData = sanitizeCsvData(csvDataWithUID)
  const ciData = await sequelize.query(
    'select ChangeImpactUId, Title from ChangeImpact where ProjectUId=:projectId and RowStatusUId=:rowStatusUid',
    {
      replacements: {
        projectId,
        rowStatusUid: constant.RowStatusId,
      },
      type: Sequelize.QueryTypes.RAW,
    }
  )

  //Clearing the 2 day old records from Temporary table 'ChangeImpactBulkUploadError' which is set for CI Bulkupload error file and response
  await sequelize.query(` 
    DELETE FROM ChangeImpactBulkUploadError
    WHERE createdOn < CAST(GETDATE() - 2 AS DATE)
  `)

  await uploadValidation(
    blobData,
    fileName,
    updatedData,
    ciData
  ); 
  // await sequelize.query(
  //   `update [dbo].[FileProcessingDetail] set ProgressIndicator='Validating' where FileProcessingDetailUId=:fileProcessingDetailId`,
  //   {
  //     replacements: { fileProcessingDetailId },
  //     type: Sequelize.QueryTypes.RAW,
  //   },
  // );

  const isCompleted = await sequelize.query(
    `Select top 1 * from cifileprocessingdetail where ProjectUId=:projectId and status!='Completed' and status != 'Failed' and status != 'Seen' and CreatedBy=:userInfoUId`,
    {
      replacements: { projectId, userInfoUId },
      type: sequelize.QueryTypes.RAW
    }
  )
  const errorMsg = `The file is already present in ${isCompleted[0][0]?.Status} status. Please wait while we process the existing file.`
  if (isCompleted[0]?.length == 0) {
    const request = await mssqlDB.getRequest(); // Get the request object
    request.input('projectUId', sql.UniqueIdentifier, projectId);
    request.input('clientUId', sql.UniqueIdentifier, clientId);
    request.input('UserInfoUId', sql.UniqueIdentifier, userInfoUId);
    request.input('FileName', sql.NVarChar(255), fileName);
    
    // Execute the stored procedure
    const results = await request.execute('[usp_insertchangeimpactfiledetails]');
    
    if (!results?.[0]?.[0]?.error) {
      return results
    }
  } else {
    throw new CustomError(errorMsg, 422, {
      success: false,
      error: errorMsg
    });
  }
};

function addUIDToCsvData(csvData, fileProcessingDetailId, projectId) {
  return csvData.map((item) => ({
    ...item,
    ProjectUId: projectId,
  }))
}

function sanitizeCsvData(csvData) {
  return csvData.map((item) =>
    Object.fromEntries(
      Object.entries(item).map(([key, value]) => [
        key.replace(/\n/g, ' '),
        value,
      ])
    )
  )
}

const uploadValidation = async (blobData,fileName , csvData,ciData) => {

  const parts = fileName.split('.');
  const fileExtension = parts[parts.length - 1].toLowerCase();
// file type 
  if (fileExtension !== 'csv' || csvData.length === 0 ) {   // file name in body '.csv'
    throw new CustomError(
      constant.errorMsg.InvalidFileType,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: [constant.errorMsg.InvalidFileType],
      }
    )
  }

  // file size
  const { contentLength } = await blobData.getProperties()
  // 10 MB file size check
  const maxSizeInBytes = config?.FILE_SIZE
  if (contentLength > maxSizeInBytes) {
    throw new CustomError(
      constant.errorMsg.SIZE,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: [constant.errorMsg.SIZE],
      }
    )
  }
  
  // invalid topic
  const columnsToCheck = ['Impact ID', 'Change Impact Status'];
  const columnsExist = csvData.some(row =>
    columnsToCheck.every(column => row.hasOwnProperty(column))
  );

  if (!columnsExist) {
    throw new CustomError(
      constant.errorMsg.InvalidTopic,
      HttpStatusCodes.UNPROCESSABLE_ENTITY,
      {
        success: false,
        error: [constant.errorMsg.InvalidTopic],
      },
    )
  }

 

  if (csvData?.length > 0) {
    const isAllIdsMatched = csvData.every((csvRow) => {
      // Skip rows without an 'ID'
      if (!csvRow.ID) return true;

      // Check if the 'ID' matches any Level04uid in ciData
      return ciData[0]?.some((data) => data.ChangeImpactUId === csvRow.ID);
    });

    // If any ID is unmatched, throw an error
    if (!isAllIdsMatched) {
      throw new CustomError(
        constant.errorMsg.InvalidProject,
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: [constant.errorMsg.InvalidProject],
        }
      )
    }
  }

   // No changes detected
   const noChangeData = csvData.filter((csvRow) => csvRow['Action Type']?.toLowerCase() === constant.OptionsEnum.actionType.NoChange.toLowerCase());
   if (noChangeData.length === csvData.length){
     throw new CustomError(
       constant.errorMsg.NoChangesDetected,
       HttpStatusCodes.UNPROCESSABLE_ENTITY,
       {
         success: false,
         error: [constant.errorMsg.NoChangesDetected],
       }
     )
   }
}

module.exports = {
  addFileDetails,
  fileUploadStatus,
  updateFileProcessingDetailStatus,
  addFileDetailsV2
};