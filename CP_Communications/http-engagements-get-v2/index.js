const constant = require('../config/constant');
const {
  getCommunicationAndEngagementV2,
  CommunicationProjectId,
  checkforvalidProgramProject,
} = require('../controller/CommunicationsController');
const {
  middleware,
  InternalError,
  BadRequestError,
  CustomError,
  routeGuard,
  readGuard,
  API_ROLES,
  clientRecordGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const sequelize = require('../config/database');
const { redis } = require('../redis');
const { ForbiddenError } = require('@cp/common/src/errors');

/**
 * This function fetch's the communication and engagement details
 * It returns the output context with error handling codes
 * @param context
 * @param req bindingdata of id,eventid and level is query params
 * @returns the output context with error handling codes
 */
const handler = async function (context, req) {
  try {
    const { id, level, eventId } = req.query;
    const errors = await InputdataexistValidation(id, level, eventId, context);

    const result =
      errors != constant.No_Records
        ? await getCommunicationAndEngagementV2(context, id, eventId, level)
        : constant.No_Records;
    context.res.body = {
      success: true,
      data: result != constant.No_Records ? result : null,
    };
  } catch (error) {

    if (error.status==403) {
      throw new ForbiddenError();
    }
    if (error.status) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.body,
      });
    } else {
      throw new InternalError(error);
    }
  }
};

const schema = joi.object().keys({
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  eventId: joi.string().guid({ version: 'uuidv4' }).required(),
  level: joi
    .string()
    .valid(constant.Ids_Level_Program, constant.Ids_Level_Project)
    .required(),
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer,
    ]),

    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.query,
      transformErrorMessage: (message) => {
        throw new BadRequestError(message);
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.query;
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
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) => req.query.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
const InputdataexistValidation = async (id, level, eventId, context) => {
  try {
    const programToProject = await checkforvalidProgramProject(
      context,
      id,
      level,
    );
    if (programToProject == null) {
      context.log.error(
        `There is no program/project. Input Program/Project : ${id}`,
      );
      return constant.No_Records;
    }

    const communicationList = await CommunicationProjectId(
      context,
      id,
      eventId,
      level,
    );
    if (communicationList.length <= 0) {
      throw new ForbiddenError( `EventID not present in any program/projectId : ${id} and eventId ${eventId}`);
    }
  } catch (error) {
    throw new CustomError(error.body, error.status, {
      success: false,
      error: error.body.error,
    });
  }
};
