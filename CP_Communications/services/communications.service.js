const {
  callStoredProcedure,
  CustomError,
  replaceSpaces,
  callStoredProcedureMsSQL
} = require('@cp/common');
const sequelize = require('../config/database');
const { activeRecord, DATE_FORMAT } = require('../config/constant');
const moment = require('moment');
const {
  convertUtcToLocal,
  calculateOffsetFromUtc,
} = require('../utils/utlis');
const sql = require("mssql");


const duplicateCommTitleErrorMessage = 'Communication already exists';

const mssqlDB = require('../config/mssqldatabase')

const queryForCheckDuplicateTitleAndStartDate =  'select CommunicationUId, Title, StartDate from Communication where ProjectUId=:projectUId and Title =:title and RowStatusUId=:rowStatus';

const mssqlQueryForCheckDuplicateTitleAndStartDate =  'select CommunicationUId, Title, StartDate from Communication where ProjectUId=ProjectUId and Title =title and RowStatusUId=rowStatusUId';

const deleteCommunication = async (context, communicationUIds) => {
  try {
    return await callStoredProcedure(
      context,
      sequelize,
      'usp_deletecommunication',
      {
        QueryType: 'DELETE',
        ids: communicationUIds,
        UserInfoUId: context.userInfoUId,
      },
    );
  } catch (error) {
    context.log.error('Delete communication failed: ', error);
    throw error;
  }
};

/**
 * --------------------------------------------------
 * Below functions are added for version-2 functions
 * --------------------------------------------------
 */

const createCommunicationV2 = async (projectId, payload, context) => {
  try {
    const commData = await sequelize.query(
      queryForCheckDuplicateTitleAndStartDate,
      {
        replacements: {
          projectUId: projectId,
          rowStatus: activeRecord,
          title: payload.title,
        },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    
    const hasDuplicateTitleAndStartDate = commData?.some((comm) => 
      moment(comm.StartDate).format(DATE_FORMAT.YYYY_MM_DD) === 
    moment(payload.startDate).format(DATE_FORMAT.YYYY_MM_DD));

  
    if (hasDuplicateTitleAndStartDate) {
      throw new CustomError(duplicateCommTitleErrorMessage, 409, {});
    } else {
      /* Handle multi line */
      payload.description = replaceSpaces(payload.description);
      payload.contentSources = replaceSpaces(payload.contentSources);
      payload.shgallkeys =payload.shgallkeys?.length === 0 ? null : payload.shgallkeys,


      payload = JSON.stringify(payload);
      const query = `EXEC usp_comms_insert @JsonArray=:payload, @projectId=:projectId`;
      console.log('Execution query',`EXEC usp_comms_insert @JsonArray='${payload}', @projectId='${projectId}'`)
    
      return await sequelize.query(query, {
        replacements: {
          projectId,
          payload,
        },
        type: sequelize.QueryTypes.RAW,
      });
    }
  } catch (error) {
    context.log.error('Create Communication has failed: ', error);
    throw error;
  }
};

const createCommunicationV3 = async (projectId, payload, context) => {
  try {
    const parameters = [
      { name: 'projectUId', value: projectId, type: sql.UniqueIdentifier },
      { name: 'rowStatusUId', value: activeRecord, type: sql.UniqueIdentifier },
      { name: 'title', value: payload.title, type: sql.NVarChar(50) }
    ];

    const commData = await mssqlDB.executeQuery(mssqlQueryForCheckDuplicateTitleAndStartDate, parameters);
    const hasDuplicateTitleAndStartDate = commData?.some((comm) =>
      moment(comm.StartDate).format(DATE_FORMAT.YYYY_MM_DD) ===
      moment(payload.startDate).format(DATE_FORMAT.YYYY_MM_DD)
    );

    if (hasDuplicateTitleAndStartDate) {
      throw new CustomError(duplicateCommTitleErrorMessage, 409, {});
    } else {
      /* Handle multi line */
      payload.owner = (payload.owner && payload.owner.length > 0) ? payload.owner.join('|') : '';
      payload.approver = (payload.approver && payload.approver.length > 0) ? payload.approver.join('|') : '';
      payload.description = replaceSpaces(payload.description);
      payload.contentSources = replaceSpaces(payload.contentSources);

      payload = JSON.stringify(payload);
      const request = await mssqlDB.getRequest();
      console.log('sp started');
      const result = await callStoredProcedureMsSQL(
        context,
        request,
        'usp_inscommunication_v3',
        {
          JsonArray: payload,
          projectId,
        },
      );
     
      return result.recordsets[1][0];
    }
  } catch (error) {
    context.log.error('Create Communication has failed: ', error);
    throw error;
  }
};

const updateCommunicationV2 = async (
  projectId,
  communicationId,
  payload,
  context,
) => {
  try {
    const commData = await sequelize.query(
      queryForCheckDuplicateTitleAndStartDate,
      {
        replacements: {
          projectUId: projectId,
          rowStatus: activeRecord,
          title: payload.title,
        },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    const hasDuplicateTitleAndStartDate = commData?.some((comm) => {
      const commStartDate = moment(convertUtcToLocal(comm.StartDate, calculateOffsetFromUtc(comm.StartDate))).format(DATE_FORMAT.YYYY_MM_DD);
      const payloadStartDate = moment(convertUtcToLocal(payload.startDate, calculateOffsetFromUtc(payload.startDate))).format(DATE_FORMAT.YYYY_MM_DD);
      return commStartDate === payloadStartDate && comm.CommunicationUId !== communicationId;
    });

    if (hasDuplicateTitleAndStartDate) {
      throw new CustomError(duplicateCommTitleErrorMessage, 409, {});
    } else {
      /* Handle multi line */
      payload.description = replaceSpaces(payload.description);
      payload.contentSources = replaceSpaces(payload.contentSources);
      payload.shgallkeys =payload.shgallkeys?.length === 0 ? null : payload.shgallkeys

      payload = JSON.stringify(payload);

      console.log('Execution query',`EXEC usp_comms_update @inputjson='${payload}', @communicationId='${communicationId}', @projectId='${projectId}'`)

      return await sequelize.query(
        'EXEC usp_comms_update @inputjson=:payload, @communicationId=:communicationId, @projectId=:projectId',
        {
          replacements: {
            projectId,
            communicationId,
            payload,
          },
          type: sequelize.QueryTypes.RAW,
        },
      );
    }
  } catch (error) {
    context.log.error('Update Communication has failed: ', error);
    throw error;
  }
};

const updateCommunicationV3 = async (
  projectId,
  communicationId,
  payload,
  context,
) => {
  try {
    const commData = await sequelize.query(
      queryForCheckDuplicateTitleAndStartDate,
      {
        replacements: {
          projectUId: projectId,
          rowStatus: activeRecord,
          title: payload.title,
        },
        type: sequelize.QueryTypes.SELECT,
      },
    );

    const hasDuplicateTitleAndStartDate = commData?.some((comm) => {
      const commStartDate = moment(convertUtcToLocal(comm.StartDate, calculateOffsetFromUtc(comm.StartDate))).format(DATE_FORMAT.YYYY_MM_DD);
      const payloadStartDate = moment(convertUtcToLocal(payload.startDate, calculateOffsetFromUtc(payload.startDate))).format(DATE_FORMAT.YYYY_MM_DD);    
      return commStartDate === payloadStartDate && comm.CommunicationUId !== communicationId;
    });

    if (hasDuplicateTitleAndStartDate) {
      throw new CustomError(duplicateCommTitleErrorMessage, 409, {});
    } else {
      /* Handle multi line */
      payload.owner = (payload.owner && payload.owner.length > 0) ? payload.owner.join('|') : '';
      payload.approver = (payload.approver && payload.approver.length > 0) ? payload.approver.join('|') : '';
      payload.description = replaceSpaces(payload.description);
      payload.contentSources = replaceSpaces(payload.contentSources);

      payload = JSON.stringify(payload);

      return await sequelize.query(
        'EXEC usp_updatecommunication_v2 @inputjson=:payload, @communicationId=:communicationId, @projectId=:projectId',
        {
          replacements: {
            projectId,
            communicationId,
            payload,
          },
          type: sequelize.QueryTypes.RAW,
        },
      );
    }
  } catch (error) {
    context.log.error('Update Communication has failed: ', error);
    throw error;
  }
};

const deleteCommunicationV2 = async (context, communicationIds) => {
  try {
    const request = await mssqlDB.getRequest();
    const result = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_deactivatecommunication',
      {
        QueryType: 'DELETE',
        ids: communicationIds,
        UserInfoUId: context.userInfoUId,
      },
    );

    return result.recordset ? result.recordset : [];
  } catch (error) {
    context.log.error('Delete communication failed: ', error);
    throw error;
  }
};

module.exports = {
  deleteCommunication,
  createCommunicationV2,
  updateCommunicationV2,
  updateCommunicationV3,
  deleteCommunicationV2,
  createCommunicationV3
};
