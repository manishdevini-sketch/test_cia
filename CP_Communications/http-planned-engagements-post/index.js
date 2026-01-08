const {
  getPlannedAndActualCommunications,
  getAllChannelAndContent,
  checkforvalidProgramProject,
} = require('../controller/CommunicationsController');
const constant = require('../config/constant');
const {
  middleware,
  InternalError,
  BadRequestError,
  CustomError,
  InvalidParamError,
  routeGuard,
  readGuard,
  API_ROLES,
  clientRecordGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const { ERROR_MESSAGE } = require('../config/constant');
const sequelize = require('../config/database');
const { redis } = require('../redis');

const validateInput = (req) => {
  if (
    req === undefined ||
    req === null ||
    req === '' ||
    (Array.isArray(req) && req.length === 0)
  ) {
    return '';
  }
  return req;
};

/**
 * This function fetch's the planned and actual comms details
 * It returns the output context with error handling codes
 * @param context
 * @param req bindingdata of id, level,channel,content,year,quarters are query params
 * @returns the output context with error handling codes
 */

const handler = async function (context, req) {
  try {
    const { id, level, year } = req.body;
    const channel = req.body.channel || '';
    const content = req.body.content || '';
    const quarters = req.body.quarters || 'all quarters';
    const workstreams = validateInput(req.body.workstreams);
    const stakeholders = validateInput(req.body.stakeholders);
    const location1 = validateInput(req.body.location1);
    const location2 = validateInput(req.body.location2);
    const location3 = validateInput(req.body.location3);
    const bph1 = validateInput(req.body.bph1);
    const bph2 = validateInput(req.body.bph2);
    const bph3 = validateInput(req.body.bph3);

    const errors = await InputdataexistValidation(
      id,
      level,
      channel,
      content,
      context,
    ); 
    const communicationPlanParams= {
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
    };
    const response =
      errors != constant.No_Records
        ? await getPlannedAndActualCommunications(communicationPlanParams )
        : constant.No_Records;
    context.res.body = {
      success: true,
      data: response != constant.No_Records ? response : null,
    };
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body);
    }
    throw new InternalError(error);
  }
};

const schema = joi.object().keys({
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  level: joi
    .string()
    .valid(constant.Ids_Level_Program, constant.Ids_Level_Project)
    .required(),
  quarters: joi
    .string()
    .regex(/^(?=.*\b(?:1|2|3|4|all quarters)\b)(?!.*,$).+$/)
    .allow(null, '')
    .optional(),
  year: joi.number().integer().min(1000).max(9999).required(),
  channel: joi.string().optional(),
  content: joi.string().optional(),
  workstreams: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  stakeholders: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location1: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location2: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location3: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  bph1: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  bph2: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
  bph3: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .optional(),
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message);
        } else {
          throw new BadRequestError(message);
        }
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.body;
      switch (level) {
        case constant.Ids_Level_Program:
          return retrieveClientUIdFromProgramUId(sequelize, id);
        case constant.Ids_Level_Project:
          return retrieveClientUIdFromProjectUId(sequelize, id);
        default:
          return Promise.resolve(undefined);
      }
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.body.id],
      getLevel: (ctx, req) => req.body.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);

const InputdataexistValidation = async (
  id,
  level,
  channel,
  content,
  context,
) => {
  try {
    const masterData = await getAllChannelAndContent(context);
    const channellist = masterData.channelList;
    const contentlist = masterData.contentList;
    const inputchannelarray = channel.split(',');
    const inputContentArray = content.split(',');
    const nonMachedListOfContent = inputContentArray.filter(
      (item) => !contentlist.includes(item),
    );
    const nonMachedList = inputchannelarray.filter(
      (item) => !channellist.includes(item),
    );
    if (nonMachedList.length > 0 && nonMachedList[0] != '') {
      throw new BadRequestError('Not matching the given channels');
    }

    if (nonMachedListOfContent.length > 0 && nonMachedListOfContent[0] != '') {
      throw new BadRequestError('Not matching the given Content');
    }

    const programToProject = await checkforvalidProgramProject(
      context,
      id,
      level,
    );
    if (programToProject == null) {
      return constant.No_Records;
    }
  } catch (error) {
    console.error('Error in InputdataexistValidation:', error.message);
    throw error;
  }
};
