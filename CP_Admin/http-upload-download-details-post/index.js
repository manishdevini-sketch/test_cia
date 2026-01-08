const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  routeGuard,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const {
  lastModifiedDetails,
} = require('../controller/LastModifiedDetailsController')
const { FileTypeEnum, ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
// TODO: (Completed) Write swagger document
const handler = async function (context, req) {
  try {
    const { type } = req.body

    const response = await lastModifiedDetails(type)
    context.res.body = {
      success: true,
      data: response,
    }
  } catch (error) {
    context.log.info(error)
    throw new InternalError(error.message)
  }
}

const schema = joi.object().keys({
  type: joi
    .string()
    .valid(...Object.values(FileTypeEnum))
    .required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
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
          ...req.body,
        }
      },
      transformErrorMessage: (message) => {
        if (
          message.includes(ERROR_MESSAGE.NOT_ALLOWED) ||
          message.includes(ERROR_MESSAGE.IS_REQUIRED)
        ) {
          throw new BadRequestError(message)
        } else {
          throw new InvalidParamError(message)
        }
      },
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
