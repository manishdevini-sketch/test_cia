const {
  getPlannedAndActualCommunicationsV3,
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
  customJoi
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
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
    const workstreams = validateInput(req.body.workstreamIds);
    const stakeholders = validateInput(req.body.level04Ids);
    const location1 = validateInput(req.body.location1Ids);
    const location2 = validateInput(req.body.location2Ids);
    const location3 = validateInput(req.body.location3Ids);
    const bph1 = validateInput(req.body.businessProcessLevel1Ids);
    const bph2 = validateInput(req.body.businessProcessLevel2Ids);
    const bph3 = validateInput(req.body.businessProcessLevel3Ids);    
    const level1 = validateInput(req.body.level01Ids);
    const level2 = validateInput(req.body.level02Ids);
    const level3 = validateInput(req.body.level03Ids);

    const errors = await InputdataexistValidation(
      id,
      level,
      channel,
      content,
      context,
    ); 
    const communicationPlanParams ={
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
            context,
    }
    const response =
      errors != constant.No_Records
        ? await getPlannedAndActualCommunicationsV3(
          communicationPlanParams 
          )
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

const schema = customJoi.object().keys({
  id: customJoi.string().guid({ version: 'uuidv4' }).required(),
  level: customJoi
    .string().restrictedCharacter()
    .valid(constant.Ids_Level_Program, constant.Ids_Level_Project)
    .required(),
  quarters: customJoi
    .string().restrictedCharacter()
    .regex(/^(?=.*\b(?:1|2|3|4|all quarters)\b)(?!.*,$).+$/)
    .allow(null, '')
    .optional(),
  year: customJoi.number().integer().min(1000).max(9999).required(),
  channel: customJoi.string().restrictedCharacter().optional(),
  content: customJoi.string().restrictedCharacter().optional(),
  workstreamIds: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level04Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location1Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location2Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel1Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel2Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
    level01Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
    level02Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
    level03Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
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
