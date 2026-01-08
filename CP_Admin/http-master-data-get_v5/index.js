const {  getReferenceDataV5 } = require('../controller/ReferenceDataController')
const {
  middleware,
  CustomError,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  readGuard,
  routeGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const schema = require('./schema')
const { ERROR_MESSAGE,levels } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { promisify } = require('util');
const zlib = require('zlib');
const gzip = promisify(zlib.gzip);

const handler = async function (context, req) {
  context.log.info(
    'Getting referenced data for selected HTTP trigger function processed a request.'
  )
  try {
    const { id, clientId, level, pageType } = req.query
    const response = await getReferenceDataV5(id, clientId, level, context, pageType)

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
      throw new CustomError(error.message, error.code, {
        success: false,
        error: error.message,
      })
    throw new InternalError(error.message)
  }
}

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

    clientRecordGuard(async (ctx, req) => req.query.clientId),
    clientRecordGuard(async (_ctx, req) => {
      const { level, id } = req.query
      if (level === levels.PROGRAM) {
        return retrieveClientUIdFromProgramUId(sequelize, id)
      } else if (level === levels.PROJECT) {
        return retrieveClientUIdFromProjectUId(sequelize, id)
      }
    }),
    
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) => req.query.level,
    }),
    customHeaderMiddleware,
  ],
  handler,
  [],
  sequelize,
  redis
)
