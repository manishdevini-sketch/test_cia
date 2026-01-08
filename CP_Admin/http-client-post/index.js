const { updateClient } = require('../controller/ClientController')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  routeGuard,
  HttpStatusCodes,
} = require('@cp/common')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { requestValidation } = require('@senacor/azure-function-middleware')
const schema = require('./schema')
const { errorMsg, joiErrMsg, ERROR_MESSAGE } = require('../config/constant')

const {
  validateCreateClientReqBody,
} = require('../middleware/clientSchemaValidation')

const handler = async function (context, req) {
  try {
    const data = req.body
    await updateClient(data)

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      body: {
        success: true,
        error: null,
      },
    }
  } catch (error) {
    if (
      error.name === 'SequelizeDatabaseError' ||
      error.name === 'RequestError'
    ) {
      throw new CustomError(errorMsg.MSG500, 500, {
        success: false,
        error: error.message,
      })
    }

    if (error.status === 422) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error,
      })
    }
    throw new InternalError(error)
  }
}

module.exports = middleware(
  [
    routeGuard([API_ROLES.EnterpriseAdminEditor, API_ROLES.OrganizationEditor]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        if (
          message.includes(joiErrMsg.mandatoryField) ||
          message.includes(joiErrMsg.invalidUId)
        ) {
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          })
        }
        if (message?.includes?.(ERROR_MESSAGE.MUST_MATCH_PATTERN)) {
          throw new CustomError(
            errorMsg.FORMAT,
            HttpStatusCodes.UNPROCESSABLE_ENTITY,
            {
              success: false,
              error: errorMsg.FORMAT,
            }
          )
        }
        throw new CustomError(message, 400, { success: false, error: message })
      },
    }),
    validateCreateClientReqBody,
  ],
  handler,
  [],
  sequelize,
  redis
)
