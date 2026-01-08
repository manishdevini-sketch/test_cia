const constant = require('../config/constant');
const {
    deleteProgramProject
} = require('../controller/ProgramProjectController');
const {
  middleware,
  InternalError,
  BadRequestError,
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
const sequelize = require('../config/database');
const { redis } = require('../redis');
const Constant = require('../config/constant');

/**
 * This function delete details of given program or project
 * It returns the output context with error handling codes
 * @param context
 * @param req bindingdata of id and level is query params
 * @returns the output context with error handling codes
 */
const handler = async function (context, req) {
  try {
    const {id, level} = req.body;
    await deleteProgramProject(id, level, context)
    context.res.body = {
        success: true,
        body: null,
      }
  } catch (error) {
    throw new InternalError(error.message)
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
        API_ROLES.EnterpriseAdminEditor,
        API_ROLES.EnterpriseAdminViewer,
        API_ROLES.OrganizationEditor,
        API_ROLES.ProgramEditor,
        API_ROLES.Developer
    ]),

    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.body,
      transformErrorMessage: (message) => {
        if (message.includes('must be')) throw new InvalidParamError(message)
            else throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
        const { level, id } = req.body
        if (level === Constant.Ids_Level_Program) {
          return retrieveClientUIdFromProgramUId(sequelize, id)
        } else if (level === Constant.Ids_Level_Project) {
          return retrieveClientUIdFromProjectUId(sequelize, id)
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
