const constant = require('../config/constant');
const {
  middleware,
  InternalError,
  BadRequestError,
  CustomError,
  routeGuard,
  readGuard,
  API_ROLES,
  getUpComingEventsDataV2,
  clientRecordGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const sequelize = require('../config/database');
const mssqlDB = require('../config/mssqldatabase');
const { redis } = require('../redis');

/**
 * This API get up coming events varies from level sent
 * return list of upcoming event api response
 *
 * @param context
 * @param req
 *
 * @return status, body
 */
const handler = async function (context, req) {
  try {
    const { id } = req.query;
    const level = req.query.level;
    const status = 200;
    const result = await getUpComingEventsDataV2(id, level, mssqlDB, context);

    context.res = {
      status,
      body: {
        success: true,
        data: result.length > 0 ? result : null,
      },
    };
  } catch (error) {
    context.log('error', error);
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
      extractValidationContentFromRequest: (context, req) => {
        return {
          id: context.req.query.id,
          level: context.req.query.level,
        };
      },
      transformErrorMessage: (message) => {
        throw new BadRequestError(message);
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.query;
      if (level == constant.Ids_Level_Program) {
        return retrieveClientUIdFromProgramUId(sequelize, id);
      } else {
        return retrieveClientUIdFromProjectUId(sequelize, id);
      }
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id], // The program or project ids to validate
      getLevel: (ctx, req) => req.query.level, // "PROGRAM" or "PROJECT"
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
