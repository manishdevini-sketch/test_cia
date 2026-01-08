const constant = require('../config/constant');
const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');
const mssqlDB = require('../config/mssqldatabase');
const MasterListItem = require('../model/MasterListItem');
const {
  callStoredProcedure,
  callStoredProcedureMsSQL,
  getPlannedAndActualCommunicationsresponse,
  getPlannedAndActualCommunicationsresponseV2,
  getPlannedAndActualCommunicationsresponseV4
} = require('@cp/common');


const validateCommunicationDetails = (communicationdetails) => {
  const requiredFields = [
    'id',
    'title',
    'description',
    'status',
    'startdate',
    'priority',
    'sender',
  ];
  return requiredFields.every(
    (field) =>
      communicationdetails[0][field] !== '' &&
      communicationdetails[0][field] !== null &&
      communicationdetails[0][field] !== undefined,
  );
};

const validateCommunicationDetailsV2 = (communicationdetails) => {
  const requiredFields = [
    'id',
    'name',
    'description',
    'status',
    'startDate',
    'priority',
    'sender',
  ];
  return requiredFields.every(
    (field) =>
      communicationdetails[0][field] !== '' &&
      communicationdetails[0][field] !== null &&
      communicationdetails[0][field] !== undefined,
  );
};

const parseArrayField = (field) => {
  return field ? JSON.parse(field) : [];
};

const parseLanguages = (languages) => {
  return languages
    ? JSON.parse(languages).map((item) => ({
        ...item,
        name: item.name.replace(/\r\n/g, ''),
      }))
    : [];
};

/**
 * This function fetch's the communication and engagement details
 * @param id uuid (project/programuId)
 * @param eventId uuid (communicationuid)
 * @param level string (PROJECT or PROGRAM)
 *
 * @returns communication details object
 */
const GetCommunicationAndEngagement = async (context, id, eventId, level) => {
  try {
    const res = await callStoredProcedure(
      context,
      sequelize,
      'usp_getcommdetails',
      { IDs: id, level, eventId },
    );
    const communicationdetails = res[0];

    if (
      !communicationdetails.length ||
      !validateCommunicationDetails(communicationdetails)
    ) {
      return constant.No_Records;
    }

    return {
      id: communicationdetails[0].id,
      title: communicationdetails[0].title,
      description: communicationdetails[0].description,
      status: communicationdetails[0].status,
      channel: communicationdetails[0].channel,
      content: communicationdetails[0].content,
      owner: communicationdetails[0].owner
        ? communicationdetails[0].owner.split(';')
        : null,
      startDate: communicationdetails[0].startdate,
      endDate: communicationdetails[0].enddate,
      frequency: communicationdetails[0].frequency || null,
      stakeholderGroups: parseArrayField(
        communicationdetails[0]?.stakeholderGroups,
      ),
      changeImpacts: parseArrayField(communicationdetails[0]?.changeImpacts),
      priority: communicationdetails[0].priority || null,
      approver: communicationdetails[0].approver || null,
      sender: communicationdetails[0].sender || null,
      locations: parseArrayField(communicationdetails[0]?.locations),
      workstreams: parseArrayField(communicationdetails[0]?.Workstreams),
      internalExternal: communicationdetails[0].internalorexternal || null,
      legalContact: communicationdetails[0].legalcontact || null,
      languages: parseLanguages(communicationdetails[0]?.Languages),
      contentSources: communicationdetails[0].contentSources || null,
      engagementLevel: communicationdetails[0].engagementLevel || null,
    };
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};

/**
 * This function check's the given communicationuid present in given project.program
 * @param id uuid (project/program uid)
 * @param eventId uuid (communicationuid)
 * @param level string (PROJECT/PROGRAM)
 * @returns communicationuid
 */

const CommunicationProjectId = async (context, id, eventId, level) => {
  const result = await callStoredProcedure(
    context,
    sequelize,
    'usp_getCommsIdWithProjectId',
    { id, eventId, level },
  );
  return result[0];
};

const convertArrayToCSV = (input) => {
  return Array.isArray(input) && input.length > 0 ? input.join(',') : input;
};

const checkForAllQuarters = async (quarters) => {
  const quartersarray = quarters.split(',');
  if (quartersarray.includes(constant.Communication.ALL_QUARTER)) {
    return constant.Quarters[constant.Communication.ALL_QUARTER];
  } else {
    return quarters;
  }
};

/**
 * function to get count of actual & planned comms for given input params from user
 * @param id uuid (projectUId/programUId)
 * @param level string (PROJECT or PROGRAM)
 * @param year string (YYYY format)
 * @param quarters string(1,2,3 or all quarters)
 * @param channel enum(Email,Virtual Event etc)
 * @param content enum(Other,Audio etc)
 * @returns object containing month, count for planned and actual comms
 */
const getPlannedAndActualCommunications = async (communicationPlanParams) => {
  try {
    let {
      id,
      level,
      year,
      quarters,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
    } = communicationPlanParams;
    const quarter = await checkForAllQuarters(quarters);

    workstreams = convertArrayToCSV(workstreams);
    stakeholders = convertArrayToCSV(stakeholders);
    location1 = convertArrayToCSV(location1);
    location2 = convertArrayToCSV(location2);
    location3 = convertArrayToCSV(location3);
    bph1 = convertArrayToCSV(bph1);
    bph2 = convertArrayToCSV(bph2);
    bph3 = convertArrayToCSV(bph3);

    return await getPlannedAndActualCommunicationsresponse(
      id,
      level,
      year,
      quarter,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
    );
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};

const getPlannedAndActualCommunicationsV2 = async (communicationPlanParams) => {
  try {
    let {
      id,
      level,
      year,
      quarters,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      ctx,
    } = communicationPlanParams;
    const quarter = await checkForAllQuarters(quarters);

    workstreams = convertArrayToCSV(workstreams);
    stakeholders = convertArrayToCSV(stakeholders);
    location1 = convertArrayToCSV(location1);
    location2 = convertArrayToCSV(location2);
    location3 = convertArrayToCSV(location3);
    bph1 = convertArrayToCSV(bph1);
    bph2 = convertArrayToCSV(bph2);
    bph3 = convertArrayToCSV(bph3);
    return await getPlannedAndActualCommunicationsresponse(
      id,
      level,
      year,
      quarter,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      sequelize,
      ctx,
    );
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};

async function getAllChannel() {
  try {
    const channelList = [];
    await MasterListItem.findAll({
      where: {
        MasterListUId: constant.UIDVALUES_MASTERLIST.Channel,
      },
    }).then((st) => {
      st.forEach((user) => {
        const temp = user.dataValues.Name;
        channelList.push(temp);
      });
    });
    return channelList;
  } catch (error) {
    console.log(`getAllChannel Error: ${error}`);
    throw error;
  }
}

async function getAllChannelAndContent(context) {
  try {
    const channelList = [];
    const contentList = [];
    const result = await callStoredProcedure(
      context,
      sequelize,
      'usp_getchannalandcontentmasterdata',
    );
    result[0].forEach((item) => {
      if (item.ChannelName) {
        channelList.push(item.ChannelName);
      } else {
        contentList.push(item.ContentType);
      }
    });
    return { channelList, contentList };
  } catch (error) {
    console.log(`getAllChannel Error: ${error}`);
    throw error;
  }
}

async function getAllContentType() {
  try {
    const ctList = [];
    await MasterListItem.findAll({
      where: {
        MasterListUId: constant.UIDVALUES_MASTERLIST.ContentType,
      },
    }).then((st) => {
      st.forEach((user) => {
        const temp = user.dataValues.Name;
        ctList.push(temp);
      });
    });
    return ctList;
  } catch (error) {
    console.log(`getAllContentType Error: ${error}`);
    throw error;
  }
}

/**
 * This method gives the updated date for the communication template
 * @param {String} templateName It can be templateName 
//  * @param {String} accessToken access token
 */

const getUpdatedDate = async (context, templateName) => {
  try {
    const request = await mssqlDB.getRequest();

    console.log('Calling stored procedure for updated date');
    const res = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_getTemplateDate',
      { templateName },
    );
    console.log('Stored procedure executed');

    // Check if 'recordsets' exists and has at least one result
    if (!res || !res.recordsets || res.recordsets.length === 0) {
      console.error('Invalid response:', res);
      throw new Error(
        'No data found or invalid response from stored procedure',
      );
    }

    const result = res.recordsets[0];

    // If result is empty or contains an error field, handle appropriately
    if (!result || result.length === 0) {
      console.error('Empty result set:', result);
      throw new Error('DB error or no data found');
    }

    // Return the updated date (ModifiedOn)
    return {
      updatedAt: result[0]?.ModifiedOn || null,
    };
  } catch (error) {
    console.log('Error occurred:', error);
    throw error; // Rethrow the error to be handled by the caller
  }
};

/**
 * This function check whether the projectuids  or programuids given by user are valid ones
 * It returns string of projectUids with comma for valid program and project data for valid project
 * @param id uuid (ProgramUid)
 * @param levl uuid (PROJECT/PROGRAM)
 * @returns the projectuids or project records
 */
const checkforvalidProgramProject = async (context, id, level) => {
  if (level == 'PROGRAM') {
    const projectIdList = await callStoredProcedure(
      context,
      sequelize,
      'usp_getvalidProgramProjectids',
      { ID: id, Level: level },
    );
    return projectIdList[0][0].project_id;
  } else if (level == 'PROJECT') {
    const projectIdList = await callStoredProcedure(
      context,
      sequelize,
      'usp_getvalidProgramProjectids',
      { ID: id, Level: level },
    );
    return projectIdList[0][0];
  }
};

/**
 * This function fetch's the communication and engagement details
 * @param id uuid (project/programuId)
 * @param eventId uuid (communicationuid)
 * @param level string (PROJECT or PROGRAM)
 *
 * @returns communication details object
 */

const getCommunicationAndEngagementV2 = async (context, id, eventId, level) => {
  try {
    const request = await mssqlDB.getRequest(); // Establish the connection
    console.log('sp started');
    const res = await callStoredProcedureMsSQL(
      context,
      request,
      'usp_getcommdetails_v2',
      {
        IDs: id,
        level,
        eventId,
      },
    );
    console.log('sp executed');
    const communicationdetails = res?.recordsets[0];
    if (
      !communicationdetails.length ||
      !validateCommunicationDetailsV2(communicationdetails)
    ) {
      return constant.No_Records;
    }

    return {
      id: communicationdetails[0].id,
      name: communicationdetails[0].name,
      description: communicationdetails[0].description,
      status: communicationdetails[0].status,
      channel: communicationdetails[0].channel,
      content: communicationdetails[0].content,
      owner:
        communicationdetails[0].owner == null ||
        communicationdetails[0].owner == undefined
          ? null
          : communicationdetails[0].owner.split(';'),
      startDate: communicationdetails[0].startDate,
      endDate: communicationdetails[0].endDate,
      frequency:
        communicationdetails[0].frequency != ''
          ? communicationdetails[0].frequency
          : null,
      level04: parseArrayField(communicationdetails[0]?.level04),
      changeImpacts: parseArrayField(communicationdetails[0].changeImpacts),
      priority:
        communicationdetails[0].priority != ''
          ? communicationdetails[0].priority
          : null,
      approver:
        communicationdetails[0].approver != ''
          ? communicationdetails[0].approver
          : null,
      sender:
        communicationdetails[0].sender != ''
          ? communicationdetails[0].sender
          : null,
      locations: parseArrayField(communicationdetails[0].locations),
      workstreams: parseArrayField(communicationdetails[0].workstreams),
      internalOrExternal:
        communicationdetails[0].internalorexternal != ''
          ? communicationdetails[0].internalorexternal
          : null,
      legalContact:
        communicationdetails[0].legalcontact != ''
          ? communicationdetails[0].legalcontact
          : null,
      languages: parseLanguages(communicationdetails[0]?.Languages),
      contentSources:
        communicationdetails[0].contentSources != ''
          ? communicationdetails[0].contentSources
          : null,
      engagementLevel:
        communicationdetails[0].engagementLevel != ''
          ? communicationdetails[0].engagementLevel
          : null,
    };
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};

const getPlannedAndActualCommunicationsV3 = async (communicationPlanParams) => {
  try {
    let {
      id,
      level,
      year,
      quarters,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
      ctx,
    } = communicationPlanParams;
    const quarter = await checkForAllQuarters(quarters);

    workstreams = convertArrayToCSV(workstreams);
    stakeholders = convertArrayToCSV(stakeholders);
    location1 = convertArrayToCSV(location1);
    location2 = convertArrayToCSV(location2);
    location3 = convertArrayToCSV(location3);
    bph1 = convertArrayToCSV(bph1);
    bph2 = convertArrayToCSV(bph2);
    bph3 = convertArrayToCSV(bph3);
    level1 = convertArrayToCSV(level1);
    level2 = convertArrayToCSV(level2);
    level3 = convertArrayToCSV(level3);
    return await getPlannedAndActualCommunicationsresponseV2(
      id,
      level,
      year,
      quarter,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
      sequelize,
      ctx,
    );
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};

const getPlannedAndActualCommunicationsV4 = async (communicationPlanParams) => {
  try {
    let {
      id,
      level,
      month,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
      ctx,
    } = communicationPlanParams;

    workstreams = convertArrayToCSV(workstreams);
    stakeholders = convertArrayToCSV(stakeholders);
    location1 = convertArrayToCSV(location1);
    location2 = convertArrayToCSV(location2);
    location3 = convertArrayToCSV(location3);
    bph1 = convertArrayToCSV(bph1);
    bph2 = convertArrayToCSV(bph2);
    bph3 = convertArrayToCSV(bph3);
    level1 = convertArrayToCSV(level1);
    level2 = convertArrayToCSV(level2);
    level3 = convertArrayToCSV(level3);

    const JsonData = JSON.stringify({ month });
    return await getPlannedAndActualCommunicationsresponseV4(
      id,
      level,
      JsonData,
      channel,
      content,
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      level1,
      level2,
      level3,
      mssqlDB,
      ctx,
    );
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};

const getCommunicationYears = async (id, level) => {
  try {
    let res;
    if (level === constant.Ids_Level_Program) {
      res = await sequelize.query(
        `SELECT DISTINCT YEAR(c.startDate) AS year FROM [dbo].[Communication] c 
			 join project p on c.projectuid=p.projectuid
			 where p.programuid=:id
			 and p.rowstatusuid=:rowStatusId
			 and c.rowstatusuid=:rowStatusId`,
        {
          replacements: { id, rowStatusId: constant.activeRecord },
          type: Sequelize.QueryTypes.RAW,
        },
      );
    } else if (level === constant.Ids_Level_Project) {
      res = await sequelize.query(
        `SELECT DISTINCT YEAR(c.startDate) AS year FROM [dbo].[Communication] c WHERE c.projectUId =:id AND c.RowStatusUId = :rowStatusId;`,
        {
          replacements: { id, rowStatusId: constant.activeRecord },
          type: Sequelize.QueryTypes.RAW,
        },
      );
    }
    const associatedCommunicationYears = res[0].map((row) => row?.year);

    // Return the desired format
    return {
      associatedCommunicationYears,
    };
  } catch (error) {
    console.log('error', error);
    throw error;
  }
};
module.exports = {
  //  getUpComingEvents,
  getPlannedAndActualCommunications,
  getAllChannel,
  getAllContentType,
  getUpdatedDate,
  GetCommunicationAndEngagement,
  CommunicationProjectId,
  checkforvalidProgramProject,
  getAllChannelAndContent,
  getCommunicationAndEngagementV2,
  getPlannedAndActualCommunicationsV2,
  getPlannedAndActualCommunicationsV3,
  getPlannedAndActualCommunicationsV4,
  getCommunicationYears,
};
