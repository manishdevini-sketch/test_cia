const { getMasterDataV7 } = require('../controller/FilterMetaDataController')
const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  readGuard,
  clientRecordGuard,
  CustomError,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const Constant = require('../config/constant')

const { requestValidation } = require('@senacor/azure-function-middleware')
const { ERROR_MESSAGE, MetaDataType } = require('../config/constant')
const joi = require('joi')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { promisify } = require('util');
const zlib = require('zlib');
const gzip = promisify(zlib.gzip);

const handler = async function (context, req) {
  try {
    const { id, clientId, level, pageType } = req.query
    const response = await getMasterDataV7(id, clientId, level, pageType, context)

    const data = {
      success: true,
      data: response,
    }

    const compressed = await gzip(Buffer.from(JSON.stringify(data)));
    context.res = {
      body: compressed,
      isRaw: true // required to send the raw compressed buffer
    };

  } catch (error) {
    if (error.status)
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message,
      })
    throw new InternalError(error.message)
  }
}

const schema = joi.object().keys({
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  clientId: joi
    .string()
    .guid({ version: ['uuidv4'] })
    .required(),
  level: joi
    .string()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
  pageType: joi
    .string()
    .valid(MetaDataType.CHANGEIMPACT, MetaDataType.COMMUNICATION, MetaDataType.STAKEHOLDER)
    .required()
})

const customHeaderMiddleware = async (context, req, next) => {
  context.res = context.res || {};
  context.res.headers = {
    ...context.res.headers, // Preserve existing headers
    'Content-Encoding': 'gzip', // Add your custom headers
  };
};

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.Developer,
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
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.query }
      },
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),

    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.query.clientId)
    }),

    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.query
      if (level === Constant.Ids_Level_Program) {
        return await retrieveClientUIdFromProgramUId(sequelize, id)
      } else if (level === Constant.Ids_Level_Project) {
        return await retrieveClientUIdFromProjectUId(sequelize, id)
      }
    }),

    readGuard({
      sequelize,
      redis,
      getIds: (_ctx, req) => [req.query.id],
      getLevel: (_ctx, req) => req.query.level,
    }),
    customHeaderMiddleware,
  ],
  handler,
  [],
  sequelize,
  redis
)