const sequelize = require('../config/database');
const config = require('../config')
const {
  transformKeys,
  isJSONValid,
  getClientLabels,
  convertUtcToLocal,
  calculateOffsetFromUtc,
} = require('../utils/utlis');
const { dataValidationSchema } = require('../utils/joi-validation');
const XlsxPopulate = require('xlsx-populate');
const csvtojson = require('csvtojson');
const {
  errorMsg,
  CONTAINER_NAMES,
  TemplateName,
  activeRecord,
} = require('../config/constant');
const { HttpStatusCodes } = require('@cp/common')
const { getBlockBlobClient, streamToBuffer } = require('../utils/blob-client');
const { CustomError, replaceSpaces, InternalError } = require('@cp/common');
const { Sequelize } = require('sequelize');
const {
  invalidateSHTableCache,
} = require('../utils/invalidate-sh-table-cache');
const constant = require('../config/constant');
const moment = require('moment');
const { getReferenceData } = require('./MasterDataController');
const { masterDataWriting } = require('./CommunicationDownloadController');
const {
  invalidateCommTemplateDownloadCache,
} = require('../utils/invalidate-comm-template-download-cache');
const mssqlDB = require('../config/mssqldatabase');
const sql = require("mssql");
const _ = require('lodash');
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache');
const { deleteCommunicationV2 } = require('../services/communications.service');



const projectSelectionQuery =
  'select name from Project where projectuid=:projectUId and RowStatusUId=:rowStatus';
/**
 * This Function used to upload the bulkdata
 * @param {*} fileName
 * @param {*} clientId
 * @param {*} projectId
 * @param {*} userInfoUId
 * @returns status success or fail
 */

const bulkUploadData = async (
  fileName,
  clientId,
  projectId,
  userInfoUId,
  ctx,
) => {
  try {
    const blobServiceClient = getBlockBlobClient();
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      CONTAINER_NAMES.New,
    );
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName);

    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

    const blobSizeInBytes = blobData.length;
    // 10485760
    // 10 MB file size check
    const maxSizeInBytes = 10 * 1024 * 1024;
    if (blobSizeInBytes > maxSizeInBytes) {
      throw new CustomError(constant.errorMsg.FileExceed, 422, {
        success: false,
        error: errorMsg.SIZE,
      });
    }
    const csvString = Buffer.from(blobData).toString();
    const csvData = (await csvtojson().fromString(csvString)) ?? [];

    // validating the data for required fields and unique title
    const validatedData = await validateData(csvData, projectId, clientId);
    // Filtering valid records
    const validRecords = validatedData.validationPassedRecords;
    const invalidRecords = validatedData.validationFailedRecords;

    let errorRecordsBlobName = '';
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (validRecords.length > 0) {
      await bulkUpload(
        validRecords,
        projectId,
        userInfoUId,
        clientId,
        fileName,
      );
      const containerCompletedCSVDownloadClient =
        blobServiceClient.getContainerClient(CONTAINER_NAMES.Completed);
      const blockBlobCompletedCSVDownloadClient =
        containerCompletedCSVDownloadClient.getBlockBlobClient(fileName);
      const copyResponse =
        await blockBlobCompletedCSVDownloadClient.beginCopyFromURL(
          blockBlobCSVDownloadClient.url,
        );
      // Check the copy status
      await copyResponse.pollUntilDone();

      // Delete the source blob if the copy was successful
      if (copyResponse.operation.state.isCompleted) {
        await blockBlobCSVDownloadClient.delete();
        console.log(`File moved to Completed.`);
      } else {
        console.error(`File move failed.`);
      }
    }

    if (invalidRecords.length > 0) {
      const projectName = await sequelize.query(projectSelectionQuery, {
        replacements: {
          projectUId: projectId,
          rowStatus: constant.activeRecord,
        },
        type: sequelize.QueryTypes.SELECT,
      });
      errorRecordsBlobName =
        fileName.split('-')[0] +
        '_' +
        projectName[0].name +
        '_BulkUpload_Error' +
        '.xlsm';

      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        CONTAINER_NAMES.Template,
      );
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(TemplateName);
      const errorContainerClient = blobServiceClient.getContainerClient(
        CONTAINER_NAMES.Error,
      );
      const blockBlobErrorClient =
        errorContainerClient.getBlockBlobClient(errorRecordsBlobName);
      const response = await blockBlobCITemplateClient.download();
      const buffer = await streamToBuffer(response.readableStreamBody);

      // custom label
      // Get customize labels from DB
      const labels = await getClientLabels(clientId);
      // master data for error file
      // Get master data from DB
      const masterData = await getReferenceData(
        projectId,
        clientId,
        constant.level.PROJECT,
        ctx,
      );

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(
        buffer,
        masterData,
        projectName[0].name,
      );

      // Indexes to write on sheet
      const headerIndex = 2;
      const instructionLetter = 'B';
      const exampleNotes = 'E';

      // Write customize label headers
      const instructionMapping = {
        Level01: {
          letter: `${instructionLetter}38`,
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: `${instructionLetter}39`,
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: `${instructionLetter}40`,
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: `${instructionLetter}42`,
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: `${instructionLetter}48`,
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: `${instructionLetter}50`,
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: `${instructionLetter}51`,
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
        // Notes customization
        Level01Notes: {
          letter: `${exampleNotes}38`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL1]}`,
        },
        Level02Notes: {
          letter: `${exampleNotes}39`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL2]}`,
        },
        Level03Notes: {
          letter: `${exampleNotes}40`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL3]}`,
        },
        LocationLevel01Notes: {
          letter: `${exampleNotes}48`,
          property: `Select from the list of all ${labels[constant.LOCATION_LEVEL.Location1]} (master data). `,
        },
        LocationLevel02Notes: {
          letter: `${exampleNotes}50`,
          property: `List of ${labels[constant.LOCATION_LEVEL.Location2]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]}, ${labels[constant.LOCATION_LEVEL.Location2]} drop-downs only show values corresponding to the selected parent states`,
        },
        LocationLevel03Notes: {
          letter: `${exampleNotes}51`,
          property: `List of${labels[constant.LOCATION_LEVEL.Location3]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]} and ${labels[constant.LOCATION_LEVEL.Location2]}, ${labels[constant.LOCATION_LEVEL.Location3]} drop-downs only show values corresponding to the selected parent states `,
        },
        Level04Notes: {
          letter: `${exampleNotes}42`,
          property: `a) on selection of any higher org level, children are auto-populated.
        b) on selection of Personas, associated ${labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]} are auto-populated.`,
        },
        personaNotes: {
          letter: `${exampleNotes}41`,
          property: `List Of Persona`,
        },
      };

      const headerMapping = {
        Level01: {
          letter: 'H',
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: 'I',
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: 'J',
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: 'L',
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: 'Q',
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: 'R',
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
      };

      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData);
      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template');
      const instructionSheet = workbook.sheet('Instructions');

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property);
      });

      Object.keys(headerMapping).forEach((v) => {
        sheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property);
      });

      invalidRecords.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName]);
        });
      });

      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync();

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(
        updatedBuffer,
        updatedBuffer.length,
      );
    }

    if (invalidRecords.length === 0) {
      // Reset cache for download template endpoint.
      await Promise.all([
        invalidateSHTableCache(clientId, projectId),
        invalidateCommTemplateDownloadCache(ctx, clientId, projectId),
        await invalidateFilterMetadataCache(projectId)
      ]);
    }

    return {
      message: invalidRecords.length === 0 ? `Success` : `Failed`,
      errorFileName: invalidRecords.length > 0 ? errorRecordsBlobName : null,
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const bulkUploadDataV2 = async (
  fileName,
  clientId,
  projectId,
  userInfoUId,
  ctx,
) => {
  try {
    const blobServiceClient = getBlockBlobClient();
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      CONTAINER_NAMES.New,
    );
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName);

    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

    const blobSizeInBytes = blobData.length;
    // 10485760
    // 10 MB file size check
    const maxSizeInBytes = 10 * 1024 * 1024;
    if (blobSizeInBytes > maxSizeInBytes) {
      throw new CustomError(constant.errorMsg.FileExceed, 422, {
        success: false,
        error: errorMsg.SIZE,
      });
    }
    const csvString = Buffer.from(blobData).toString();
    const csvData = (await csvtojson().fromString(csvString)) ?? [];

    // validating the data for required fields and unique title
    const validatedData = await validateData(csvData, projectId, clientId);
    // Filtering valid records
    const validRecords = validatedData.validationPassedRecords;
    const invalidRecords = validatedData.validationFailedRecords;

    let errorRecordsBlobName = null;
    // Calling Stored procedure for Bulk insert incase 0 invalid records
    if (validRecords.length > 0) {
      await bulkUpload(
        validRecords,
        projectId,
        userInfoUId,
        clientId,
        fileName,
      );
      const containerCompletedCSVDownloadClient =
        blobServiceClient.getContainerClient(CONTAINER_NAMES.Completed);
      const blockBlobCompletedCSVDownloadClient =
        containerCompletedCSVDownloadClient.getBlockBlobClient(fileName);
      const copyResponse =
        await blockBlobCompletedCSVDownloadClient.beginCopyFromURL(
          blockBlobCSVDownloadClient.url,
        );
      // Check the copy status
      await copyResponse.pollUntilDone();

      // Delete the source blob if the copy was successful
      if (copyResponse.operation.state.isCompleted) {
        await blockBlobCSVDownloadClient.delete();
        console.log(`File moved to Completed.`);
      } else {
        console.error(`File move failed.`);
      }
    }
    if (invalidRecords.length > 0) {
      const projectName = await sequelize.query(projectSelectionQuery, {
        replacements: {
          projectUId: projectId,
          rowStatus: constant.activeRecord,
        },
        type: sequelize.QueryTypes.SELECT,
      });
      errorRecordsBlobName =
        fileName.split('-')[0] +
        '_' +
        projectName[0].name +
        '_BulkUpload_Error' +
        '.xlsm';

      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        CONTAINER_NAMES.Template,
      );
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(TemplateName);
      const errorContainerClient = blobServiceClient.getContainerClient(
        CONTAINER_NAMES.Error,
      );
      const blockBlobErrorClient =
        errorContainerClient.getBlockBlobClient(errorRecordsBlobName);
      const response = await blockBlobCITemplateClient.download();
      const buffer = await streamToBuffer(response.readableStreamBody);

      // custom label
      // Get customize labels from DB
      const labels = await getClientLabels(clientId);
      // master data for error file
      // Get master data from DB
      const masterData = await getReferenceData(
        projectId,
        clientId,
        constant.level.PROJECT,
        ctx,
      );

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(
        buffer,
        masterData,
        projectName[0].name,
      );

      // Indexes to write on sheet
      const headerIndex = 2;
      const instructionLetter = 'B';
      const exampleNotes = 'E';

      // Write customize label headers
      const instructionMapping = {
        Level01: {
          letter: `${instructionLetter}38`,
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: `${instructionLetter}39`,
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: `${instructionLetter}40`,
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: `${instructionLetter}42`,
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: `${instructionLetter}48`,
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: `${instructionLetter}50`,
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: `${instructionLetter}51`,
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
        // Notes customization
        Level01Notes: {
          letter: `${exampleNotes}38`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL1]}`,
        },
        Level02Notes: {
          letter: `${exampleNotes}39`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL2]}`,
        },
        Level03Notes: {
          letter: `${exampleNotes}40`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL3]}`,
        },
        LocationLevel01Notes: {
          letter: `${exampleNotes}48`,
          property: `Select from the list of all ${labels[constant.LOCATION_LEVEL.Location1]} (master data). `,
        },
        LocationLevel02Notes: {
          letter: `${exampleNotes}50`,
          property: `List of ${labels[constant.LOCATION_LEVEL.Location2]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]}, ${labels[constant.LOCATION_LEVEL.Location2]} drop-downs only show values corresponding to the selected parent states`,
        },
        LocationLevel03Notes: {
          letter: `${exampleNotes}51`,
          property: `List of${labels[constant.LOCATION_LEVEL.Location3]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]} and ${labels[constant.LOCATION_LEVEL.Location2]}, ${labels[constant.LOCATION_LEVEL.Location3]} drop-downs only show values corresponding to the selected parent states `,
        },
        Level04Notes: {
          letter: `${exampleNotes}42`,
          property: `a) on selection of any higher org level, children are auto-populated.
        b) on selection of Personas, associated ${labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]} are auto-populated.`,
        },
        personaNotes: {
          letter: `${exampleNotes}41`,
          property: `List Of Persona`,
        },
      };

      const headerMapping = {
        Level01: {
          letter: 'H',
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: 'I',
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: 'J',
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: 'L',
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: 'Q',
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: 'R',
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
      };

      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData);
      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template');
      const instructionSheet = workbook.sheet('Instructions');

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property);
      });

      Object.keys(headerMapping).forEach((v) => {
        sheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property);
      });

      const transformDatesInvalidRecord = invalidRecords.map((record) => {
        record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE] = new Date(
          record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE],
        ).toISOString();
        record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = record[
          constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE
        ]
          ? new Date(
              record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE],
            ).toISOString()
          : null;
        return record;
      });

      transformDatesInvalidRecord.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName]);
        });
      });

      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync();

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(
        updatedBuffer,
        updatedBuffer.length,
      );
    }

    if (validRecords.length > 0) {
      // Reset cache for download template endpoint.
      await Promise.all([
        invalidateSHTableCache(clientId, projectId),
        invalidateCommTemplateDownloadCache(ctx, clientId, projectId),
        await invalidateFilterMetadataCache(projectId)
      ]);
    }

    return {
      success: validRecords.length > 0,
      totalRecordToBeInserted: validRecords.length + invalidRecords.length,
      totalRecordInserted: validRecords.length,
      totalFailedInserted: invalidRecords.length,
      errorFileName: errorRecordsBlobName,
    };
  } catch (error) {
    console.log(error);
    throw error;
  }
};

const conditionForTitleAndStartDateDB = (e, data) => {
  return (
    e.Title?.toLowerCase() === data.Title.toLowerCase() &&
    moment(
      convertUtcToLocal(e.StartDate, calculateOffsetFromUtc(e.StartDate)),
    ).format(constant.DATE_FORMAT.YYYY_MM_DD) ===
      moment(
        convertUtcToLocal(
          data[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE],
          calculateOffsetFromUtc(
            data[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE],
          ),
        ),
      ).format(constant.DATE_FORMAT.YYYY_MM_DD)
  );
};

const conditionForTitleAndStartDateCSV = (e, data) => {
  return (
    e.Title?.toLowerCase() === data.Title.toLowerCase() &&
    moment(e[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE]).format(
      constant.DATE_FORMAT.YYYY_MM_DD,
    ) ===
      moment(data[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE]).format(
        constant.DATE_FORMAT.YYYY_MM_DD,
      )
  );
};

/* function to validate bulk upload csv file data
 * @param {*} csvData csv file data
 * @param {*} projectId projectId Guid
 * @param {*} clientId client Id Guid
 * @returns validation error if any
 */

// validate data v2
async function validateData(csvData, projectId, clientId) {
  const labelsObj = await getClientLabels(clientId);
  const ciData = await mssqlDB.executeQuery(
    'select CommunicationUId, Title, StartDate from Communication where ProjectUId=@projectUId and rowstatusuid=@rowStatus',
    [
      { name: "projectUId", type: sql.NVarChar, value: projectId }, 
      { name: "rowStatus", type: sql.NVarChar, value: activeRecord }
    ]
  );

  // check  comunication exist for the project
  if (csvData?.length > 0) {
    const isAllIdsMatched = csvData.every((csvRow) => {
      // Skip rows without an 'ID'
      if (!csvRow['ID']) return true;

      // Check if the 'ID' matches any communicationuid in ciData
      return ciData?.some((data) => data.CommunicationUId === csvRow['ID']);
    });

    // If any ID is unmatched, throw an error
    if (!isAllIdsMatched) {
      throw new CustomError(
        'Communication does not exist in the project.',
        422,
        {
          success: false,
          error: constant.errorMsg.INVALID,
        },
        422,
      );
    }
  }

  const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
  const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);

  // data validation check - required check, data tyep check, string length, enums matching using joi library
  const validationSchema = dataValidationSchema(labelsObj, lowestLocRes[0]?.LowestLocation);

  const validationFailedRecords = [];
  const validationPassedRecords = [];

  const uniqueIds = csvData.map(
    (csv) => csv[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID],
  );
 
  const seenIds = new Set();
  console.log('before loop in validate');
  csvData.forEach((data) => {
    const validationResult = validationSchema.validate(data, {
      abortEarly: false,
    });

    if (validationResult.error) {
      // data[constant.COMMUNICATION_TEMPLATE_FIELD.ERROR_DESCRIPTION] =
      //   validationResult.error?.details
      //     ? validationResult.error?.details
      //         .map((error) => error.message)
      //         .join(', ')
      //     : 'One or More mandatory field is empty or invalid';
      // validationFailedRecords.push(data);

      const errorDetail = validationResult.error?.details;

      if (errorDetail?.length) {
        const messages = errorDetail.map((e) => e.message);

        if (messages.length > 1) {
          // Remove trailing dot from all 
          for (let i = 0; i < messages.length; i++) {
            if (messages[i].endsWith('.')) {
              messages[i] = messages[i].slice(0, -1);
            }
          }
        }
        const errorMessage = messages.join(', ');
        data[constant.COMMUNICATION_TEMPLATE_FIELD.ERROR_DESCRIPTION] = errorMessage.endsWith('.') ? errorMessage: errorMessage + '.';
      } else {
        data[constant.COMMUNICATION_TEMPLATE_FIELD.ERROR_DESCRIPTION] = 'One or More mandatory field is empty or invalid';
      }

      validationFailedRecords.push(data);
    } else {
      const matchingTitleObj = ciData?.some((e) =>
        conditionForTitleAndStartDateDB(e, data),
      );
      const matchingTitleObjWithId = ciData
        ?.filter((comms) => !uniqueIds.includes(comms.CommunicationUId))
        .filter(
          (db) =>
            db[constant.COMMUNICATION_TEMPLATE_FIELD.TITLE] ===
            data[constant.COMMUNICATION_TEMPLATE_FIELD.TITLE],
        )
        ?.some((e) => conditionForTitleAndStartDateDB(e, data));
      const matchingTitleObjWithCsvData = csvData
        ?.filter(
          (csv) =>
            csv[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID] !==
            data[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID],
        )
        ?.filter(
          (csv) =>
            csv[constant.COMMUNICATION_TEMPLATE_FIELD.TITLE] ===
            data[constant.COMMUNICATION_TEMPLATE_FIELD.TITLE],
        )
        ?.some((e) => conditionForTitleAndStartDateCSV(e, data));

      const isNotUniqueTitle = data[
        constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID
      ]
        ? matchingTitleObjWithId || matchingTitleObjWithCsvData
        : !data[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID] &&
          matchingTitleObj;

      if (seenIds.has(data[labelsObj[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]])) {
        // If the name is already seen, add errorDescription to the object
        data[constant.fields.errorDescription] = data[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID] + constant.invalidInputJoiValidation.alreadyExists ;
      } else {
        // If it's a unique name, add it to the 'seenNames' set
        seenIds.add(data[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID]);
      }
      
      if (isNotUniqueTitle) {
        data[constant.COMMUNICATION_TEMPLATE_FIELD.ERROR_DESCRIPTION] =
          'Start Date and Title' + constant.invalidInputJoiValidation.uniqueName;
        validationFailedRecords.push(data);
      } else {
        validationPassedRecords.push(data);
      }
    }
  });
  console.log('completed loop in validate');
  return {
    validationPassedRecords,
    validationFailedRecords,
  };
}

/**
 * function to return updated json data after adding/ replacing dynamic labels
 * @param {*} finalJson Json csv data
 * @param {*} clientId client Id Guid
 * @returns master labels based on client Id
 */
const processLabels = async (finalJson, clientId) => {
  const labelsObj = await getClientLabels(clientId);
  for (const [key, val] of Object.entries(labelsObj)) {
    for (const object1 of finalJson) {
      if (key != val && object1.hasOwnProperty(val)) {
        object1[key] = object1[val];
        delete object1[val];
      }
    }
  }
};

const handleMultilineAndTab = async (parsedArray) => {
  return parsedArray.map((obj) => ({
    ...obj,
    Description: replaceSpaces(obj.Description),
    ContentSources: replaceSpaces(obj.ContentSources),
  }));
};

/**
 * This method gives the updated date for the communication template
 * @param {*} dataArray array of data
 * @returns object communication Id of title is present
 */
async function updateCommunicationUID(modifiedArray) {
  return await Promise.all(
    modifiedArray.map(async (obj) => {
      obj.ID = obj.ID ? obj.ID : '00000000-0000-0000-0000-000000000000';
      return obj;
    }),
  );
}

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
/**
 * function to call bulk upload SP
 * @param {*} csvData array of data from csv file
 * @param {*} projectId projectId Guid
 * @param {*} UserInfoUID UserInfo Id Guid
 * @param {*} clientId client Id Guid
 * @param {*} fileName string
 * @returns true if SP insertion/ updation was successfull or else returns error
 */

const bulkUploadV1 = async (
  csvData,
  projectId,
  UserInfoUID,
  clientId,
  fileProcessingDetailId,
  fileName = '',
) => {
  try {
    const jsonArray = JSON.stringify(csvData);
    const finalJson = JSON.parse(jsonArray);

    await processLabels(finalJson, clientId); // Handling the dynamic labels for Location1,Location2,Location3,Level04 , so that Json should contain fixed header

    const modifiedArray = finalJson.map(transformKeys); // JOSN validation
    // To update the CommunicationuId with "00000000-0000-0000-0000-000000000000"

    const updatedData = await handleMultilineAndTab(modifiedArray);
    const updateUID = await updateCommunicationUID(updatedData);

    const updatedJSON = JSON.stringify(updateUID);

    if (!isJSONValid(updatedJSON)) {
      throw new CustomError(`Payload not in JSON format`, 422, {
        success: false,
        error: errorMsg.INVALID,
      });
    } else {
      //TODO : Remove this call 
      // console.time('LocMapping');
      // await getShgLocMapping(
      //   updatedJSON,
      //   projectId,
      //   fileProcessingDetailId
      // )
      // console.timeEnd('LocMapping')
      
      // const combinedresult = updateUID.map(item1 => {
      //   const match = shgLocMapping[0].find(item2 => item2.title === item1.Title);
      //   return {
      //     ...item1, // Pull all fields from array1
      //     ShgLoc: match?.stakeholder_json ?? {} // Optional chaining with fallback
      //   };
      // });

      // updatedJSON = JSON.stringify(combinedresult);

      console.time('CommsUploadVerification');
      const results = await executeBulkUploadVerification(
        updatedJSON,
        projectId,
        fileProcessingDetailId,
        UserInfoUID,
      );
      console.timeEnd('CommsUploadVerification');
      let finalResult = {};
      const validRecordsCount=results[0]
      const invalidRecorsCount= results[1]?.length

    if (!results?.[0]?.[0]?.error) {
      if(validRecordsCount && invalidRecorsCount == 0){
        console.log('before bulkupload sp')
        await sequelize.query(
          `update [dbo].[FileProcessingDetail] set ProgressIndicator='Processing' where FileProcessingDetailUId=:fileProcessingDetailId`,
          {
            replacements: { fileProcessingDetailId },
            type: Sequelize.QueryTypes.RAW,
          },
        );
        console.time('CommsInsUpdSPExecution');

        // console.time('LocMapping');
        // await getShgLocMapping(
        //   updatedJSON,
        //   projectId,
        //   fileProcessingDetailId
        // )
        // console.timeEnd('LocMapping')

       executeBulkUploadNewProcedure1(
          updatedJSON,
          projectId,
          UserInfoUID,
          fileName,
          fileProcessingDetailId
        )
        console.timeEnd('CommsInsUpdSPExecution');

//         const res= await executeBulkUploadNewProcedure(
//          validRecordsCount,
//          projectId,
//          UserInfoUID,
//          fileName,
//          fileProcessingDetailId
//        )
//        console.timeEnd('CommsInsUpdSPExecution');

// const errorString = res?.recordset?.[0]?.Error;
// if (errorString) {
//   const errorObject = JSON.parse(errorString);

//   if (Array.isArray(errorObject) && errorObject[0]?.status === 422) {
//     throw new CustomError(
//       errorObject[0]?.message,
//       422,
//       {
//         success: false,
//         error: errorObject[0]?.message
//       },
//       422
//     );
//   }
// }  
       console.log('after bulkupload sp')
       finalResult = {validRecordsResult : validRecordsCount.length}
       
     }
     
     if(results?.[1] !== null)
     {
      finalResult ={...finalResult,validRecordsResult : validRecordsCount,
       errorResult : results?.[1]
        }
      
     }
    return finalResult
    } 
    else {
      handleBulkUploadError(results)
    }
  }
 } catch (error) {
    console.error(`Communication Bulk insert error: ${error}`);
    throw error;
  }
};

const handleBulkUploadError = (results) => {
  const [error] = JSON.parse(results[0][0].error);
  if (error.status === 500) {
    throw new InternalError(error.message);
  } else {
    throw new CustomError(error.message, error.status, {
      success: false,
      error: error.message,
    });
  }
};

const executeBulkUploadNewProcedure1 = async (
  updatedJSON,
  projectId,
  UserInfoUID,
  fileName,
  fileProcessingDetailId
) => {
  try {
    console.time('CommBulkUpload');

    const request1 = await mssqlDB.getRequest();
    request1.input('JsonCsvData', sql.NVarChar, updatedJSON);
    request1.input('projectUId', sql.UniqueIdentifier, projectId);
    request1.input('FileProcessingDetailUId', sql.UniqueIdentifier, fileProcessingDetailId);

    await request1.execute('[usp_bulkupload_comms_shglocmap_v1]');

    const request2 = await mssqlDB.getRequest();
    request2.input('projectUID', sql.UniqueIdentifier, projectId);
    request2.input('UserInfoUId', sql.UniqueIdentifier, UserInfoUID);
    request2.input('createdBy', sql.UniqueIdentifier, UserInfoUID);
    request2.input('FileProcessingDetailId', sql.UniqueIdentifier, fileProcessingDetailId);
    request2.input('FileName', sql.NVarChar, fileName);

    await request2.execute('[usp_bulkupload_comms_insupd_v2_opt]');

    console.timeEnd('CommBulkUpload');

    return;
  } catch (error) {
    console.error(`Error during executeBulkUploadNewProcedure1 func execution: ${error}`)
    console.error(`Error during executeBulkUploadNewProcedure1 func execution: ${error.message}`)
    await handleSPTimeout(fileProcessingDetailId)

    return false; // Return false if there's an error
  }
};

async function handleSPTimeout(fileProcessingDetailId) {
  try {
    await sequelize.query(
      `
      UPDATE FileProcessingDetail
      SET Status = 'Failed', ModifiedOn =GETDATE()
      WHERE FileProcessingDetailUid = :id
      `,
      {
        replacements: { id: fileProcessingDetailId },
        type: sequelize.QueryTypes.UPDATE,
      }
    );
    console.log('Status updated to Failed due to timeout.');
  } catch (updateError) {
    console.error('Failed to update status after timeout:', updateError);
  }
}

const executeBulkUploadNewProcedure = async (
  updatedJSON,
  projectId,
  UserInfoUID,
  fileName,
  fileProcessingDetailId,
) => {
  // let retryAttempt = 1;
  // const maxRetries = 3;
  // while (retryAttempt <= maxRetries) {
    // try {
      console.time('CommBulkUpload');
    const request = await mssqlDB.getRequest(); // Get the request object
 
    request.input('projectUID', sql.UniqueIdentifier, projectId);
    request.input('UserInfoUId', sql.UniqueIdentifier, UserInfoUID);
    request.input('createdBy', sql.UniqueIdentifier, UserInfoUID);
    request.input('FileProcessingDetailId', sql.UniqueIdentifier, fileProcessingDetailId);
    request.input('FileName', sql.NVarChar, fileName);
 
    // TODO : call the shgloc sp here
    const res = request.execute('[usp_bulkupload_comms_insupd_v2_opt]'); // Execute the stored procedure
 
      console.timeEnd('CommBulkUpload')
      return true
    // }
    // catch (error) {
    //   console.error(`Error during executeBulkUploadNewProcedure ${error}`);
    //   console.error(`Error during attempt ${retryAttempt}: ${error.message}`);
    //   await delay(500);
    // }
 
    // retryAttempt++;
  // }
};

const executeBulkUploadVerification = async (
  updatedJSON,
  projectId,
  fileProcessingDetailId,
  UserInfoUID,
) => {


  try {
    console.log('starting date', new Date())

    const queryString = `EXEC [usp_bulkupload_comms_validation_v2] 
  @JsonCsvData='${updatedJSON}', 
  @projectUId='${projectId}', 
  @UserInfoUID='${UserInfoUID}',
  @FileProcessingDetailId='${fileProcessingDetailId}'`;

    console.log("Executing Query:", queryString);


    const request = await mssqlDB.getRequest(); // Get the request object
    request.input('JsonCsvData', sql.NVarChar, updatedJSON);
    request.input('projectUId', sql.UniqueIdentifier, projectId);
    request.input('UserInfoUID', sql.UniqueIdentifier, UserInfoUID);
    request.input('FileProcessingDetailId', sql.UniqueIdentifier, fileProcessingDetailId);

    const result = await request.execute('[usp_bulkupload_comms_validation_v2]'); // Execute the stored procedure
    return result.recordsets; // Return the data


  } catch (error) {
    console.error(`Error during attempt verfication: ${error}`)
    console.error(`Error during attempt verfication: ${error.message}`)

    await handleSPTimeout(fileProcessingDetailId)
  }
}

const getShgLocMapping = async (
  updatedJSON,
  projectId,
  FileProcessingDetailUId
) => {
  

    try {
      console.log('starting date',new Date())      

const request = await mssqlDB.getRequest(); // Get the request object
request.input('JsonCsvData', sql.NVarChar, updatedJSON);
request.input('projectUId', sql.UniqueIdentifier, projectId);
request.input('FileProcessingDetailUId', sql.UniqueIdentifier, FileProcessingDetailUId);


const result = await request.execute('[usp_bulkupload_comms_shglocmap_v1]'); // Execute the stored procedure
return result.recordsets; // Return the data

     
    } catch (error) {
      console.error(`Error during attempt verfication: ${error}`)
      console.error(`Error during attempt verfication: ${error.message}`)
      await delay(500)
    }
}

const bulkUpload = async (
  csvData,
  projectId,
  UserInfoUID,
  clientId,
  fileName = '',
) => {
  try {
    // Creating the json from csv data
    const jsonArray = JSON.stringify(csvData);
    const finalJson = JSON.parse(jsonArray);

    await processLabels(finalJson, clientId); // Handling the dynamic labels for Location1,Location2,Location3,Level04 , so that Json should contain fixed header

    const modifiedArray = finalJson.map(transformKeys); // JOSN validation
    // To update the CommunicationuId with "00000000-0000-0000-0000-000000000000"

    const updatedData = await handleMultilineAndTab(modifiedArray);
    const updateUID = await updateCommunicationUID(updatedData);

    const updatedJSON = JSON.stringify(updateUID);

    if (!isJSONValid(updatedJSON)) {
      throw new CustomError(`Payload not in JSON format`, 422, {
        success: false,
        error: errorMsg.INVALID,
      });
    } else {
      // if it is valid json we are calling Stored procedure
      const validRecords = csvData.length;
      let results;

      let retryAttempt = 1;
      const maxRetries = 3;
      /* FIND THE BETTER WAY TO UPLOAD THE DATA IN THE DATABASE FOR REFACTORING */
      while (retryAttempt <= maxRetries) {
        try {
          results = await sequelize.query(
            'EXEC [usp_commsbulkupload] @JsonCsvData=:updatedJSON, @projectUId=:projectId, @UserInfoUId=:UserInfoUID, @FileName=:fileName, @ValidRecords=:validRecords',
            {
              replacements: {
                updatedJSON,
                projectId,
                UserInfoUID,
                fileName,
                validRecords,
              },
              type: Sequelize.QueryTypes.RAW,
            },
          );
          if (!results[0][0].Error) {
            // No error, break out of the loop
            return results;
          } else {
            // Introduce a delay before the next attempt
            await delay(500);
          }
        } catch (error) {
          console.error(
            `Error during attempt ${retryAttempt}: ${error.message}`,
          );

          // Introduce a delay before the next attempt
          await delay(500);
        }

        retryAttempt++;
      }
      if (results[0][0].Error) {
        const res = JSON.parse(results[0][0].Error);
        throw new CustomError(res[0].message, res[0].status, {
          success: false,
          message: res[0].message,
        });
      } else {
        throw new CustomError(
          `SP failed to execute after 3 attempts - ${results[0][0].ERROR}`,
          500,
          errorMsg.MSG500,
        );
      }
    }
  } catch (error) {
    console.error(`Bulk insert error: ${error}`);
    throw error;
  }
};

const bulkUploadDataV3 = async (
  fileName,
  clientId,
  projectId,
  fileProcessingDetailId,
  ctx,
) => {
  const blobServiceClient = getBlockBlobClient();
  const containercsvDownloadClient = blobServiceClient.getContainerClient(
    CONTAINER_NAMES.New,
  );
  const blockBlobCSVDownloadClient =
    containercsvDownloadClient.getBlockBlobClient(fileName);

  const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

  const blobSizeInBytes = blobData.length;
  // 10485760
  // 10 MB file size check
  const maxSizeInBytes = 10 * 1024 * 1024;
  if (blobSizeInBytes > maxSizeInBytes) {
    throw new CustomError(constant.errorMsg.FileExceed, 422, {
      success: false,
      error: errorMsg.SIZE,
    });
  }
  const csvString = Buffer.from(blobData).toString('utf8');
  const csvData = (await csvtojson().fromString(csvString)) ?? [];
  console.time('initialValidation');
  // validating the data for required fields and unique title
  const validatedData = await validateData(csvData, projectId, clientId);
  console.timeEnd('initialValidation');

  // Filtering valid records
  const validRecords = validatedData.validationPassedRecords;
  const invalidRecords = validatedData.validationFailedRecords;

  const combinedRecords = [...validRecords, ...invalidRecords];

  let errorRecordsBlobName = null;

  const result = await bulkUploadV1(
    combinedRecords,
    projectId,
    ctx.userInfoUId,
    clientId,
    fileProcessingDetailId,
    fileName,
  );

  const containerCompletedCSVDownloadClient =
    blobServiceClient.getContainerClient(CONTAINER_NAMES.Completed);
  const blockBlobCompletedCSVDownloadClient =
    containerCompletedCSVDownloadClient.getBlockBlobClient(fileName);
  const copyResponse =
    await blockBlobCompletedCSVDownloadClient.beginCopyFromURL(
      blockBlobCSVDownloadClient.url,
    );
  // Check the copy status
  await copyResponse.pollUntilDone();

  //  Delete the source blob if the copy was successful
  if (copyResponse.operation.state.isCompleted) {
    await blockBlobCSVDownloadClient.delete();
    console.log(`File moved to Completed.`);
  } else {
    console.error(`File move failed.`);
  }

  if (result?.errorResult?.length > 0) {
    const rowStatus = constant.activeRecord;
    const [projectName, programName, userName, clientName] = await Promise.all([
      sequelize.query(projectSelectionQuery, {
        replacements: {
          projectUId: projectId,
          rowStatus,
        },
        type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(
        `select prg.name from Program prg INNER JOIN Project prj ON prj.ProgramUID = prg.ProgramUId AND prj.RowStatusUId='00100000-0000-0000-0000-000000000000' where prj.projectuid=:projectId and prg.RowStatusUId='00100000-0000-0000-0000-000000000000'`,
        {
          replacements: { projectId },
          type: Sequelize.QueryTypes.SELECT,
        }
      ),
      sequelize.query(
        'select name from UserInfo where userInfoUId=:userInfoUId and RowStatusUId=:rowStatus',
        {
          replacements: {
            userInfoUId: ctx.userInfoUId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        },
      ),
      sequelize.query(
        'select name from client where clientUId=:clientId and RowStatusUId=:rowStatus',
        {
          replacements: {
            clientId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        },
      ),
    ]);
    const date = new Date();
    // This formats it to something like '2024-12-17_15-30-00'
    const dateString = date.toISOString().replace(/T/, '_').replace(/\..+/, '');
    errorRecordsBlobName =
      clientName[0].name +
      '_' +
      projectName[0].name +
      '_' +
      userName[0].name +
      '_' +
      'Communication_BulkUpload_Error' +
      '_' +
      dateString +
      '.xlsm';

    const ciTemplateContainerClient = blobServiceClient.getContainerClient(
      CONTAINER_NAMES.Template,
    );
    const blockBlobCITemplateClient =
      ciTemplateContainerClient.getBlockBlobClient(TemplateName);
    const errorContainerClient = blobServiceClient.getContainerClient(
      CONTAINER_NAMES.Error,
    );
    const blockBlobErrorClient =
      errorContainerClient.getBlockBlobClient(errorRecordsBlobName);
    const response = await blockBlobCITemplateClient.download();
    const buffer = await streamToBuffer(response.readableStreamBody);

    // custom label
    // Get customize labels from DB
    const labels = await getClientLabels(clientId);
    // master data for error file
    // Get master data from DB
    const masterData = await getReferenceData(
      projectId,
      clientId,
      constant.level.PROJECT,
      ctx,
    );

    // Master data writing on template file
    const blobWithMasterData = await masterDataWriting(
      buffer,
      masterData,
      projectName[0].name,
    );

    // Load the template using xlsx-populate
    const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData);
    // Access the desired sheet of the Excel template
     // Access the desired sheet
      const templateSheet = workbook.sheet('Template_Communications');
      const exampleSheet = workbook.sheet('Template Examples_Comms');
      const definitionsSheet = workbook.sheet('Definitions');

    
          // Indexes to write on sheet
          const dataIndex = 5;
          const headerIndex = 4;
          const definitionLetter = 'B';
          const programProjectRange = '1';
          const dateFormat = 'DD-MMM-YYYY';
    
          const headerTemplateMapping = {
            Level01: {
              letter: 'I',
              property: labels[constant.StakeholderGroup.LEVEL1],
            },
            Level02: {
              letter: 'J',
              property: labels[constant.StakeholderGroup.LEVEL2],
            },
            Level03: {
              letter: 'K',
              property: labels[constant.StakeholderGroup.LEVEL3],
            },
            Level04: {
              letter: 'M',
              property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
            },
            LocationLevel01: {
              letter: 'R',
              property: labels[constant.LOCATION_LEVEL.Location1],
            },
            LocationLevel02: {
              letter: 'S',
              property: labels[constant.LOCATION_LEVEL.Location2],
            },
            LocationLevel03: {
              letter: 'T',
              property: labels[constant.LOCATION_LEVEL.Location3],
            },
          };
    
          const headerExampleMapping = {
            Level01: {
              letter: 'H',
              property: labels[constant.StakeholderGroup.LEVEL1],
            },
            Level02: {
              letter: 'I',
              property: labels[constant.StakeholderGroup.LEVEL2],
            },
            Level03: {
              letter: 'J',
              property: labels[constant.StakeholderGroup.LEVEL3],
            },
            Level04: {
              letter: 'L',
              property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
            },
            LocationLevel01: {
              letter: 'Q',
              property: labels[constant.LOCATION_LEVEL.Location1],
            },
            LocationLevel02: {
              letter: 'R',
              property: labels[constant.LOCATION_LEVEL.Location2],
            },
            LocationLevel03: {
              letter: 'S',
              property: labels[constant.LOCATION_LEVEL.Location3],
            },
          };
    
          const definitionsMapping = {
            Level01: {
              letter: `${definitionLetter}12`,
              property: labels[constant.StakeholderGroup.LEVEL1],
            },
            Level02: {
              letter: `${definitionLetter}13`,
              property: labels[constant.StakeholderGroup.LEVEL2],
            },
            Level03: {
              letter: `${definitionLetter}14`,
              property: labels[constant.StakeholderGroup.LEVEL3],
            },
            Level04: {
              letter: `${definitionLetter}16`,
              property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
            },
            LocationLevel01: {
              letter: `${definitionLetter}21`,
              property: labels[constant.LOCATION_LEVEL.Location1],
            },
            LocationLevel02: {
              letter: `${definitionLetter}22`,
              property: labels[constant.LOCATION_LEVEL.Location2],
            },
            LocationLevel03: {
              letter: `${definitionLetter}23`,
              property: labels[constant.LOCATION_LEVEL.Location3],
            },
        }
    
        templateSheet
        .cell(`B${programProjectRange}`)
        .value(`${programName?.[0]?.name} | ${projectName?.[0]?.name} | File Downloaded  ${moment().format(dateFormat)}`)
      exampleSheet
        .cell(`A${programProjectRange}`)
        .value(`${programName?.[0]?.name} | ${projectName?.[0]?.name} | File Downloaded  ${moment().format(dateFormat)}`)
          Object.keys(headerExampleMapping).forEach((v) => {
            exampleSheet
              .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
              .value(headerExampleMapping[v].property);
          });
    
          Object.keys(headerTemplateMapping).forEach((v) => {
            templateSheet
              .cell(`${headerTemplateMapping[v].letter}${headerIndex}`)
              .value(headerTemplateMapping[v].property);
          });
    
          Object.keys(definitionsMapping).forEach((v) => {
            definitionsSheet
              .cell(`${definitionsMapping[v].letter}`)
              .value(definitionsMapping[v].property)
          })

    const transformDatesInvalidRecord = result.errorResult.map((record) => {
      let enddateObj = null;

      if (record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE]) {
        const [startMonth, startDay, startYear] =
          record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE].split('/');
        const startdateObj = new Date(
          `${startYear}-${startMonth}-${startDay}`,
        ).toISOString();
        record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE] = startdateObj;
      }

      if (record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE]) {
        const [endMonth, endDay, endYear] =
          record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE].split('/');
        enddateObj = new Date(`${endYear}-${endMonth}-${endDay}`).toISOString();
        record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = enddateObj;
      } else {
        record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = null;
      }

      return record;
    });

       if (transformDatesInvalidRecord && transformDatesInvalidRecord.length > 0) {
            const rangeData = templateSheet.range(
              `C${dataIndex}:AE${transformDatesInvalidRecord.length + dataIndex}`,
            );
            // TO DO: optimize
            rangeData.value(_.map(transformDatesInvalidRecord, _.values));
          }

    // Save the updated workbook
    const updatedBuffer = await workbook.outputAsync();

    // Upload the updated Excel copy to the destination container
    await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length);
  }

  if (result?.validRecordsResult > 0) {
    // Reset cache for download template endpoint.
    await Promise.all([
      invalidateSHTableCache(clientId, projectId),
      invalidateCommTemplateDownloadCache(ctx, clientId, projectId),
    ]);
  }

  return {
    success: result.validRecordsResult > 0,
    totalRecordToBeInserted: combinedRecords?.length,
    totalRecordInserted: result.validRecordsResult,
    totalFailedInserted: result?.errorResult?.length,
    errorFileName: errorRecordsBlobName,
  };
};

const bulkUploadDataBlobScheduler = async ( ctx,fileName,) => {
  const blobServiceClient = getBlockBlobClient();
    const containercsvDownloadClient = blobServiceClient.getContainerClient(
      'communication-csv',
    );
    const blockBlobCSVDownloadClient =
      containercsvDownloadClient.getBlockBlobClient(fileName);

    const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();

    const blobSizeInBytes = blobData.length;
    // 10485760
    // 10 MB file size check
    const maxSizeInBytes = 10 * 1024 * 1024;
    if (blobSizeInBytes > maxSizeInBytes) {
      throw new CustomError(constant.errorMsg.FileExceed, 422, {
        success: false,
        error: errorMsg.SIZE,
      });
    }
    const csvString = Buffer.from(blobData).toString('utf8');
    const csvData = (await csvtojson().fromString(csvString)) ?? [];
  ;

  const projectId = '';
  const clientId = '';
  const fileProcessingDetailId = '';
  const userInfoUId = '';

 // validating the data for required fields and unique title
 console.time('InitialValidation');
 const validatedData = await validateData(csvData, projectId, clientId);
 console.timeEnd('InitialValidation');
 // Filtering valid records
 const validRecords = validatedData.validationPassedRecords;
 const invalidRecords = validatedData.validationFailedRecords;


 const combinedRecords = [...validRecords, ...invalidRecords]

 let errorRecordsBlobName = null;

 const result = await bulkUploadV1(
  combinedRecords,
  projectId,
  userInfoUId,
  clientId,
  fileProcessingDetailId,
  fileName
)


   const containerCompletedCSVDownloadClient =
   blobServiceClient.getContainerClient(CONTAINER_NAMES.Completed);
 const blockBlobCompletedCSVDownloadClient =
   containerCompletedCSVDownloadClient.getBlockBlobClient(fileName);
 const copyResponse =
   await blockBlobCompletedCSVDownloadClient.beginCopyFromURL(
     blockBlobCSVDownloadClient.url,
   );
 // Check the copy status
 await copyResponse.pollUntilDone();

//  Delete the source blob if the copy was successful
 if (copyResponse.operation.state.isCompleted) {
  await blockBlobCSVDownloadClient.delete();
   console.log(`File moved to Completed.`);
 } else {
   console.error(`File move failed.`);
 }

   if(result?.errorResult?.length > 0){
    const rowStatus = constant.activeRecord;
    const [projectName, userName, clientName] = await Promise.all([
      sequelize.query(
      'select name from Project where projectuid=:projectUId and RowStatusUId=:rowStatus',
        {
          replacements: {
            projectUId: projectId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        },
      ),
      sequelize.query(
        'select name from UserInfo where userInfoUId=:userInfoUId and RowStatusUId=:rowStatus',
        {
          replacements: {
            userInfoUId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        }
      ),
      sequelize.query(
        'select name from client where clientUId=:clientId and RowStatusUId=:rowStatus',
        {
          replacements: {
            clientId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        }
      ),
    ]);
          const date = new Date();
          // This formats it to something like '2024-12-17_15-30-00'
          const dateString = date.toISOString().replace(/T/, '_').replace(/\..+/, ''); 
          errorRecordsBlobName =
          clientName[0].name +
            '_' +
            projectName[0].name +
            '_' +
            userName[0].name+
            '_' +
            'Communication_BulkUpload_Error' +
            '_' +
            dateString +
            '.xlsm';

      const ciTemplateContainerClient = blobServiceClient.getContainerClient(
        CONTAINER_NAMES.Template,
      );
      const blockBlobCITemplateClient =
        ciTemplateContainerClient.getBlockBlobClient(TemplateName);
      const errorContainerClient = blobServiceClient.getContainerClient(
        CONTAINER_NAMES.Error,
      );
      const blockBlobErrorClient =
        errorContainerClient.getBlockBlobClient(errorRecordsBlobName);
      const response = await blockBlobCITemplateClient.download();
      const buffer = await streamToBuffer(response.readableStreamBody);

      // custom label
      // Get customize labels from DB
      const labels = await getClientLabels(clientId);
      // master data for error file
      // Get master data from DB
      ctx.userInfoUId = userInfoUId;
      const masterData = await getReferenceData(
        projectId,
        clientId,
        constant.level.PROJECT,
        ctx,
      );

      // Master data writing on template file
      const blobWithMasterData = await masterDataWriting(
        buffer,
        masterData,
        projectName[0].name,
      );

      // Indexes to write on sheet
      const headerIndex = 2;
      const instructionLetter = 'B';
      const exampleNotes = 'E';

      // Write customize label headers
      const instructionMapping = {
        Level01: {
          letter: `${instructionLetter}38`,
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: `${instructionLetter}39`,
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: `${instructionLetter}40`,
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: `${instructionLetter}42`,
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: `${instructionLetter}48`,
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: `${instructionLetter}50`,
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: `${instructionLetter}51`,
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
        // Notes customization
        Level01Notes: {
          letter: `${exampleNotes}38`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL1]}`,
        },
        Level02Notes: {
          letter: `${exampleNotes}39`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL2]}`,
        },
        Level03Notes: {
          letter: `${exampleNotes}40`,
          property: `List of ${labels[constant.StakeholderGroup.LEVEL3]}`,
        },
        LocationLevel01Notes: {
          letter: `${exampleNotes}48`,
          property: `Select from the list of all ${labels[constant.LOCATION_LEVEL.Location1]} (master data). `,
        },
        LocationLevel02Notes: {
          letter: `${exampleNotes}50`,
          property: `List of ${labels[constant.LOCATION_LEVEL.Location2]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]}, ${labels[constant.LOCATION_LEVEL.Location2]} drop-downs only show values corresponding to the selected parent states`,
        },
        LocationLevel03Notes: {
          letter: `${exampleNotes}51`,
          property: `List of${labels[constant.LOCATION_LEVEL.Location3]} (master Data), on selection of ${labels[constant.LOCATION_LEVEL.Location1]} and ${labels[constant.LOCATION_LEVEL.Location2]}, ${labels[constant.LOCATION_LEVEL.Location3]} drop-downs only show values corresponding to the selected parent states `,
        },
        Level04Notes: {
          letter: `${exampleNotes}42`,
          property: `a) on selection of any higher org level, children are auto-populated.
        b) on selection of Personas, associated ${labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD]} are auto-populated.`,
        },
        personaNotes: {
          letter: `${exampleNotes}41`,
          property: `List Of Persona`,
        },
      };

      const headerMapping = {
        Level01: {
          letter: 'H',
          property: labels[constant.StakeholderGroup.LEVEL1],
        },
        Level02: {
          letter: 'I',
          property: labels[constant.StakeholderGroup.LEVEL2],
        },
        Level03: {
          letter: 'J',
          property: labels[constant.StakeholderGroup.LEVEL3],
        },
        Level04: {
          letter: 'L',
          property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
        },
        LocationLevel01: {
          letter: 'Q',
          property: labels[constant.LOCATION_LEVEL.Location1],
        },
        LocationLevel02: {
          letter: 'R',
          property: labels[constant.LOCATION_LEVEL.Location2],
        },
        LocationLevel03: {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location3],
        },
      };

      // Load the template using xlsx-populate
      const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData);
      // Access the desired sheet of the Excel template
      const sheet = workbook.sheet('Template');
      const instructionSheet = workbook.sheet('Instructions');

      Object.keys(instructionMapping).forEach((v) => {
        instructionSheet
          .cell(`${instructionMapping[v].letter}`)
          .value(instructionMapping[v].property);
      });

      Object.keys(headerMapping).forEach((v) => {
        sheet
          .cell(`${headerMapping[v].letter}${headerIndex}`)
          .value(headerMapping[v].property);
      });


      const transformDatesInvalidRecord = result.errorResult.map((record) => {
        console.log('record', record);
        let enddateObj = null;
    
        if (record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE]) {
            const [startMonth, startDay, startYear] = record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE].split('/');
            const startdateObj = new Date(`${startYear}-${startMonth}-${startDay}`).toISOString();
            record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE] = startdateObj;
        }
    
        if (record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE]) {
            const [endMonth, endDay, endYear] = record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE].split('/');
            enddateObj = new Date(`${endYear}-${endMonth}-${endDay}`).toISOString();
            record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = enddateObj;
        } else {
            record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = null;
        }
    
        return record;
    });

      transformDatesInvalidRecord.forEach((data, rowIndex) => {
        Object.keys(data).forEach((columnName, colIndex) => {
          sheet.cell(rowIndex + 3, colIndex + 2).value(data[columnName]);
        });
      });

      // Save the updated workbook
      const updatedBuffer = await workbook.outputAsync();

      // Upload the updated Excel copy to the destination container
      await blockBlobErrorClient.uploadData(
        updatedBuffer,
        updatedBuffer.length,
      );
    }

    if (result?.validRecordsResult > 0) {
      // Reset cache for download template endpoint.
      await Promise.all([
        invalidateSHTableCache(clientId, projectId),
        invalidateCommTemplateDownloadCache(ctx, clientId, projectId),
      ]);
    }    

return {
  success: result.validRecordsResult > 0,
  totalRecordToBeInserted: combinedRecords?.length,
  totalRecordInserted: result.validRecordsResult,
  totalFailedInserted:result?.errorResult?.length,
  errorFileName : errorRecordsBlobName
}
}

const bulkUploadDataV4 = async (
  fileName,
  clientId,
  projectId,
  fileProcessingDetailId,
  ctx,
) => {
  const blobServiceClient = getBlockBlobClient();
  const containercsvDownloadClient = blobServiceClient.getContainerClient(
    CONTAINER_NAMES.New,
  );
  const blockBlobCSVDownloadClient =
    containercsvDownloadClient.getBlockBlobClient(fileName);

  const blobData = await blockBlobCSVDownloadClient.downloadToBuffer();
 
  const blobSizeInBytes = blobData.length;

  const csvString = Buffer.from(blobData).toString('utf8');

  const data = (await csvtojson().fromString(csvString)) ?? [];
  
  // Precompute lowercased action types for comparison
  const actionTypes = {
    edit: String(constant.OptionsEnum.actionType.Edit).toLowerCase(),
    add: String(constant.OptionsEnum.actionType.Add).toLowerCase(),
    delete: String(constant.OptionsEnum.actionType.Delete).toLowerCase(),
    noChange: String(constant.OptionsEnum.actionType.NoChange).toLowerCase(),
  };

  // Utility function: Check if a row is not completely empty
  const isNotEmptyRow = (obj) => !Object.values(obj).every(value => value === '' || value === null);

  // Process data in a single loop to reduce multiple iterations
  let csvData = [];
  let toBeDeletedData = [];
  let noChangeData = [];

  for (const row of data) {
    if (!isNotEmptyRow(row)) continue;

    const actionType = String(row[constant.COMMUNICATION_TEMPLATE_FIELD.ACTION_TYPE] || '').toLowerCase();

    if (actionType === actionTypes.edit || actionType === actionTypes.add) {
      if (row.ShgLoc === '' || row.ShgLoc === undefined) {
        row.ShgLoc = {};
      }
      csvData.push(row);
    } else if (actionType === actionTypes.delete) {
      toBeDeletedData.push(row);
    } else if (actionType === actionTypes.noChange || actionType === '') {
      noChangeData.push(row);
    }
  }

  const commsData = await sequelize.query(
    'select CommunicationUId, Title, StartDate from Communication where ProjectUId=:projectUId and rowstatusuid=:rowStatus',
    {
      replacements: {
        projectUId: projectId,
        rowStatus: activeRecord,
      },
      type: sequelize.QueryTypes.SELECT,
    },
  );

  await uploadValidation(
    blobData,
    fileName,
    [...csvData, ...toBeDeletedData,...noChangeData],
    commsData
  ); 

    // Final result check for all NoChange
    if (noChangeData.length === data.length) {
      throw new CustomError(
        constant.errorMsg.NoChangesDetected,
        HttpStatusCodes.UNPROCESSABLE_ENTITY,
        {
          success: false,
          error: [constant.errorMsg.NoChangesDetected],
        }
      )
    }

  await sequelize.query(
    `update [dbo].[FileProcessingDetail] set ProgressIndicator='Validating' where FileProcessingDetailUId=:fileProcessingDetailId`,
    {
      replacements: { fileProcessingDetailId },
      type: Sequelize.QueryTypes.RAW,
    },
  );
  console.time('initialValidation');
  // validating the data for required fields and unique title
  const validatedData = await validateData(csvData, projectId, clientId);
  console.timeEnd('initialValidation');

  // Filtering valid records
  const validRecords = validatedData.validationPassedRecords;
  const invalidRecords = validatedData.validationFailedRecords;

  const combinedRecords = [...validRecords, ...invalidRecords];

  let errorRecordsBlobName = null;

  const getClientLowestLevelLocationQuery = `SELECT dbo.fn_getClientLowestLocation('${clientId}') AS LowestLocation`;
  const lowestLocRes = await mssqlDB.executeQuery(getClientLowestLevelLocationQuery);

  const result = await bulkUploadV1(
    combinedRecords,
    projectId,
    ctx.userInfoUId,
    clientId,
    fileProcessingDetailId,
    fileName,
  );
  const countresult = validationcountresult(result)

  if (Object.keys(countresult).length === 0) {
  const containerCompletedCSVDownloadClient =
    blobServiceClient.getContainerClient(CONTAINER_NAMES.Completed);
  const blockBlobCompletedCSVDownloadClient =
    containerCompletedCSVDownloadClient.getBlockBlobClient(fileName);
  const copyResponse =
    await blockBlobCompletedCSVDownloadClient.beginCopyFromURL(
      blockBlobCSVDownloadClient.url,
    );
  // Check the copy status
  await copyResponse.pollUntilDone();
  
  //  Delete the source blob if the copy was successful
  if (copyResponse.operation.state.isCompleted) {
    await blockBlobCSVDownloadClient.delete();
    console.log(`File moved to Completed.`);
  } else {
    console.error(`File move failed.`);
  }
}
  const allRecordtobePushedinErrorfile = [...result?.errorResult, ...result?.validRecordsResult, ...toBeDeletedData ]
  if (result?.errorResult?.length > 0) {
    const rowStatus = constant.activeRecord;
    const [projectName, programName, userName, clientName] = await Promise.all([
      sequelize.query(projectSelectionQuery, {
          replacements: {
            projectUId: projectId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
      }),
      sequelize.query(
        `select prg.name from Program prg INNER JOIN Project prj ON prj.ProgramUID = prg.ProgramUId AND prj.RowStatusUId='00100000-0000-0000-0000-000000000000' where prj.projectuid=:projectId and prg.RowStatusUId='00100000-0000-0000-0000-000000000000'`,
        {
          replacements: { projectId },
          type: Sequelize.QueryTypes.RAW,
        }
      ),
      sequelize.query(
        'select name from UserInfo where userInfoUId=:userInfoUId and RowStatusUId=:rowStatus',
        {
          replacements: {
            userInfoUId: ctx.userInfoUId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        },
      ),
      sequelize.query(
        'select name from client where clientUId=:clientId and RowStatusUId=:rowStatus',
        {
          replacements: {
            clientId,
            rowStatus,
          },
          type: sequelize.QueryTypes.SELECT,
        },
      ),
    ]);
    const date = new Date();
    // This formats it to something like '2024-12-17_15-30-00'
    const dateString = date.toISOString().replace(/T/, '_').replace(/\..+/, '');
    errorRecordsBlobName =
      clientName[0].name +
      '_' +
      projectName[0].name +
      '_' +
      userName[0].name +
      '_' +
      'Communication_BulkUpload_Error' +
      '_' +
      dateString +
      '.xlsm';

    const ciTemplateContainerClient = blobServiceClient.getContainerClient(
      CONTAINER_NAMES.Template,
    );
    const blockBlobCITemplateClient =
      ciTemplateContainerClient.getBlockBlobClient(TemplateName);
    const errorContainerClient = blobServiceClient.getContainerClient(
      CONTAINER_NAMES.Error,
    );
    const blockBlobErrorClient =
      errorContainerClient.getBlockBlobClient(errorRecordsBlobName);
    const response = await blockBlobCITemplateClient.download();
    const buffer = await streamToBuffer(response.readableStreamBody);

    // custom label
    // Get customize labels from DB
    const labels = await getClientLabels(clientId);
    // master data for error file
    // Get master data from DB
    const masterData = await getReferenceData(
      projectId,
      clientId,
      constant.level.PROJECT,
      ctx,
    );

    // Master data writing on template file
    const blobWithMasterData = await masterDataWriting(
      buffer,
      masterData,
      projectName[0].name,
    );

    // Load the template using xlsx-populate
    const workbook = await XlsxPopulate.fromDataAsync(blobWithMasterData);
    // Access the desired sheet of the Excel template
     // Access the desired sheet
      const templateSheet = workbook.sheet('Template_Communications');
      const exampleSheet = workbook.sheet('Template Examples_Comms');
      const definitionsSheet = workbook.sheet('Definitions');
      

    // Indexes to write on sheet
          const dataIndex = 5;
          const headerIndex = 4;
          const definitionLetter = 'B';
          const programProjectRange = '1';
          const dateFormat = 'DD-MMM-YYYY';

          const headerTemplateMapping = {
      Level01: {
              letter: 'K',
        property: labels[constant.StakeholderGroup.LEVEL1],
      },
      Level02: {
              letter: 'L',
        property: labels[constant.StakeholderGroup.LEVEL2],
      },
      Level03: {
              letter: 'M',
        property: labels[constant.StakeholderGroup.LEVEL3],
      },
      Level04: {
              letter: 'O',
        property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
      },
          };

      if(lowestLocRes[0]?.LowestLocation === 1) {
        headerTemplateMapping.LocationLevel01 = {
          letter: 'T',
          property: labels[constant.LOCATION_LEVEL.Location1],
        }
      }

      if(lowestLocRes[0]?.LowestLocation === 2) {
        headerTemplateMapping.LocationLevel02 = {
          letter: 'T',
          property: labels[constant.LOCATION_LEVEL.Location2],
        }
      }

      if(lowestLocRes[0]?.LowestLocation === 3) {
        headerTemplateMapping.LocationLevel03 = {
          letter: 'T',
          property: labels[constant.LOCATION_LEVEL.Location3],
        }
      }
    
          const headerExampleMapping = {
      Level01: {
        letter: 'H',
        property: labels[constant.StakeholderGroup.LEVEL1],
      },
      Level02: {
        letter: 'I',
        property: labels[constant.StakeholderGroup.LEVEL2],
      },
      Level03: {
        letter: 'J',
        property: labels[constant.StakeholderGroup.LEVEL3],
      },
      Level04: {
        letter: 'L',
        property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
      },
    };

      if(lowestLocRes[0]?.LowestLocation === 1) {
        headerExampleMapping.LocationLevel01 = {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location1],
        }
      }
      if(lowestLocRes[0]?.LowestLocation === 2) {
        headerExampleMapping.LocationLevel02 = {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location2],
        }
      }
      if(lowestLocRes[0]?.LowestLocation === 3) {
        headerExampleMapping.LocationLevel03 = {
          letter: 'S',
          property: labels[constant.LOCATION_LEVEL.Location3],
        }
      }

         const definitionsMapping = {
                 Level01: {
                   letter: `${definitionLetter}14`,
                   property: labels[constant.StakeholderGroup.LEVEL1],
                 },
                 Level02: {
                   letter: `${definitionLetter}15`,
                   property: labels[constant.StakeholderGroup.LEVEL2],
                 },
                 Level03: {
                   letter: `${definitionLetter}16`,
                   property: labels[constant.StakeholderGroup.LEVEL3],
                 },
                 Level04: {
                   letter: `${definitionLetter}18`,
                   property: labels[constant.StakeholderGroup.STAKEHOLDER_GROUP_FIELD],
                 },
             }
         
             if(lowestLocRes[0]?.LowestLocation === 1) {
               definitionsMapping.LocationLevel01 = {
                 letter: `${definitionLetter}23`,
                 property: labels[constant.LOCATION_LEVEL.Location1],
               }
             }
             if(lowestLocRes[0]?.LowestLocation === 2) {
               definitionsMapping.LocationLevel02 = {
                 letter: `${definitionLetter}23`,
                 property: labels[constant.LOCATION_LEVEL.Location2],
               }
             }
             if(lowestLocRes[0]?.LowestLocation === 3) {
               definitionsMapping.LocationLevel03 = {
                 letter: `${definitionLetter}23`,
                 property: labels[constant.LOCATION_LEVEL.Location3],
               }
             }
    
        templateSheet
        .cell(`B${programProjectRange}`)
        .value(`${programName?.[0]?.[0]?.name} | ${projectName?.[0]?.name} | File Downloaded ${moment().format(dateFormat)}`)
      exampleSheet
        .cell(`A${programProjectRange}`)
        .value(`${programName?.[0]?.[0]?.name} | ${projectName?.[0]?.name} | File Downloaded ${moment().format(dateFormat)}`)
          Object.keys(headerExampleMapping).forEach((v) => {
            exampleSheet
              .cell(`${headerExampleMapping[v].letter}${headerIndex}`)
              .value(headerExampleMapping[v].property);
    });

          Object.keys(headerTemplateMapping).forEach((v) => {
            templateSheet
              .cell(`${headerTemplateMapping[v].letter}${headerIndex}`)
              .value(headerTemplateMapping[v].property);
    });
    
          Object.keys(definitionsMapping).forEach((v) => {
            definitionsSheet
              .cell(`${definitionsMapping[v].letter}`)
              .value(definitionsMapping[v].property)
          })

        if (lowestLocRes[0]?.LowestLocation === 1) {
          templateSheet.cell(`T2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} of the engagement?`);
          exampleSheet.cell(`S2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} of the engagement?`)
          definitionsSheet.cell(`C23`).value('Top-level locations affected by the change')
          definitionsSheet.cell(`D23`).value('To identify where the communication or engagement is being targeted. To refine the locations, please use the communication detail page')
          definitionsSheet.cell(`G23`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location1]} of the engagement? \nList of locations (${labels[constant.LOCATION_LEVEL.Location1]})`)
          definitionsSheet.cell(`G23`).style("wrapText", true);
        }
        if (lowestLocRes[0]?.LowestLocation === 2) {
          templateSheet.cell(`T2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} of the engagement?`);
          exampleSheet.cell(`S2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} of the engagement?`)
          definitionsSheet.cell(`C23`).value(`Secondary-level locations associated with ${labels[constant.LOCATION_LEVEL.Location2]}.`)
          definitionsSheet.cell(`D23`).value('To provide more granular location details for the engagement. To refine the locations, please use the communication detail page')
          definitionsSheet.cell(`G23`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location2]} of the engagement? \nList of locations (${labels[constant.LOCATION_LEVEL.Location2]})`)
          definitionsSheet.cell(`G23`).style("wrapText", true);
        }
        if (lowestLocRes[0]?.LowestLocation === 3) {
          templateSheet.cell(`T2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} of the engagement?`);
          exampleSheet.cell(`S2`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} of the engagement?`)
          definitionsSheet.cell(`C23`).value(`Third-level locations associated with ${labels[constant.LOCATION_LEVEL.Location3]}.`)
          definitionsSheet.cell(`D23`).value('To provide even more detailed geographic targeting for the engagement. To refine the locations, please use the communication detail page')
          definitionsSheet.cell(`G23`).value(`What are the ${labels[constant.LOCATION_LEVEL.Location3]} of the engagement? \nList of locations (${labels[constant.LOCATION_LEVEL.Location3]})`)
          definitionsSheet.cell(`G23`).style("wrapText", true);
        }  

    const transformDatesInvalidRecord = allRecordtobePushedinErrorfile.map((record) => {
      let enddateObj = null;

      if (record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE]) {
        const [startMonth, startDay, startYear] =
          record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE].split('/');
        const startdateObj = new Date(
          `${startYear}-${startMonth}-${startDay}`,
        ).toISOString();
        record[constant.COMMUNICATION_TEMPLATE_FIELD.START_DATE] = startdateObj;
      }

      if (record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE]) {
        const [endMonth, endDay, endYear] =
          record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE].split('/');
        enddateObj = new Date(`${endYear}-${endMonth}-${endDay}`).toISOString();
        record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = enddateObj;
      } else {
        record[constant.COMMUNICATION_TEMPLATE_FIELD.END_DATE] = null;
      }

      return record;
    });

    // need optimization to display proper user data with error description
    csvData.forEach((csvRow) => {
      const matchingRecord = transformDatesInvalidRecord.find(
        (record) => record.Title === csvRow.Title
      );
      csvRow.errorDescription = csvRow?.ErrorDescription ? csvRow.ErrorDescription.replaceAll('<comma>',','): '';
      csvRow['Error Description'] = csvRow?.['Error Description'] ? csvRow['Error Description'].replaceAll('<comma>',','): '';
      if (matchingRecord) {
        csvRow.errorDescription = matchingRecord.ErrorDescription;
        csvRow.StartDate = matchingRecord.StartDate;
        csvRow.EndDate = matchingRecord.EndDate;
      }
    });
    const data = [...csvData, ...toBeDeletedData, ...noChangeData];

       if (transformDatesInvalidRecord && transformDatesInvalidRecord.length > 0) {
            const rangeData = templateSheet.range(
              `C${dataIndex}:AF${data.length + dataIndex}`,
            );
            // TO DO: optimize
            rangeData.value(_.map(data, _.values));
          }

    // Save the updated workbook
    const updatedBuffer = await workbook.outputAsync();

    // Upload the updated Excel copy to the destination container
    await blockBlobErrorClient.uploadData(updatedBuffer, updatedBuffer.length);
  } else {
    // Process Deletion of data with action type column delete
    await bulkUploadDelete(ctx, toBeDeletedData)
  }

    // Reset cache for download template endpoint.
    await Promise.all([
      invalidateSHTableCache(clientId, projectId),
      invalidateCommTemplateDownloadCache(ctx, clientId, projectId),
    ]);

    // // deleting the data from Intermediate tables    
    //  sequelize.query(
    //   `delete from [dbo].[CommsIntermediateLocation] where FileProcessingDetailUId=:fileProcessingDetailId`,
    //   {
    //     replacements: { fileProcessingDetailId },
    //     type: Sequelize.QueryTypes.DELETE,
    //   },
    // );

    //  sequelize.query(
    //   `delete from [dbo].[CommsIntermediate] where FileProcessingDetailUId=:fileProcessingDetailId`,
    //   {
    //     replacements: { fileProcessingDetailId },
    //     type: Sequelize.QueryTypes.DELETE,
    //   },
    // );

  if (Object.keys(countresult).length > 0) {
    const validationMessages = constant.validationErrorComment

  
    const formattedArray = Object.entries(countresult)
    .filter(([key]) => validationMessages[key])
    .map(([key, count]) => {
      const stringerror = `row(s) ${validationMessages[key]}`
      return `${count} ${stringerror}`;
    });
   
    return {
      success: false,
      totalRecord: combinedRecords?.length + toBeDeletedData?.length ?? 0,
      errorFileName:errorRecordsBlobName,
      error : formattedArray
    }
  }


  return {
    success: result.validRecordsResult.length > 0 || toBeDeletedData?.length > 0,
    totalRecord: combinedRecords?.length + toBeDeletedData?.length,
    errorFileName: errorRecordsBlobName,
  };
};

const bulkUploadDelete = async(context, deletedData) => {
  const ids = deletedData?.map((data) => data[constant.COMMUNICATION_TEMPLATE_FIELD.UNIQUE_ID]);
  if (ids.length > 0) {
  await deleteCommunicationV2(context, ids.join(',')) 
}
}
const uploadValidation = async (blobData, fileName , csvData, commsData) => {
 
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
  const blobSizeInBytes = blobData.length;
  // 10 MB file size check
  const maxSizeInBytes = config.FILE_SIZE
  if (blobSizeInBytes > maxSizeInBytes) {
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
  const columnsToCheck = ['Channel / Medium', 'Content / Event Types'];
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
      }
    )
  } 
 
  if (csvData?.length > 0) {
    const isAllIdsMatched = csvData.every((csvRow) => {
      // Skip rows without an 'ID'
      if (!csvRow.ID) return true;
 
      // Check if the 'ID' matches any Level04uid in commsData
      return commsData?.some((data) => data.CommunicationUId === csvRow.ID);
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
}

const validationcountresult = (sprecords) => {
  const errortypejoi = constant.validationErrorTypebox
  const validationCounts = {};
  if (sprecords?.errorResult){
    sprecords?.errorResult.forEach((recordmessage) => { 
      const errorMessages = recordmessage?.ErrorDescription.split(',');
      recordmessage.ErrorDescription = recordmessage?.ErrorDescription ? recordmessage.ErrorDescription.replaceAll('<comma>',','): ''
      const matchedValidationNames = new Set();
      let matchFound = false; // Flag to check if a match was found
    
      errorMessages.forEach((message) => {
        errortypejoi.forEach((validationObjectName) => {
          const validationObject = constant[validationObjectName];
          Object.entries(validationObject).forEach(([key, value]) => {
            value = value.endsWith('.') ? value.slice(0, -1) : value;
            message = message.endsWith('.') ? message.slice(0, -1) : message;
            // Check if the message includes the value and the validation has not been counted already
            if (message.includes(value) && !matchedValidationNames.has(validationObjectName)) {
              const validationName = validationObjectName;
              // Mark this validation object as counted for this record
              matchedValidationNames.add(validationObjectName);
              // Increment the count for the validation object
              if (!validationCounts[validationName]) {
                validationCounts[validationName] = 1;
              } else {
                validationCounts[validationName] += 1;
              }
              matchFound = true; // A match has been found for this message
            }
          });
        });
      });
    
      // If no matches were found for this record, increment the counter for invalidInputJoiValidation
      if (!matchFound) {
        if (!validationCounts["invalidInputJoiValidation"]) {
          validationCounts["invalidInputJoiValidation"] = 1;
        } else {
          validationCounts["invalidInputJoiValidation"] += 1;
        }
      }
    });
return validationCounts
  }
  return {}
// sprecords?.validRecordsResult[0].forEach((sperrorhandle)=>{
//   if (sperrorhandle.error.length>0) {
//     validationCounts["invalidInputJoiVlaidation"] = validationCounts["invalidInputJoiVlaidation"]?  validationCounts["invalidInputJoiVlaidation"] + 1 : 1;
//   }
// })

}



module.exports = {
  validateData,
  getClientLabels,
  bulkUploadData,
  bulkUploadDataV2,
  bulkUploadDataV3,
  bulkUploadDataBlobScheduler,
  bulkUploadDataV4
};
