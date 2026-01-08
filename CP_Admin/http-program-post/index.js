const { createProgram } = require('../controller/ProgramController')
const {
  middleware,
  InternalError,
  CustomError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
} = require('@cp/common')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { requestValidation } = require('@senacor/azure-function-middleware')
const {
  programSchemaValidation,
  validateProgramReqBody,
} = require('../middleware/programSchemaValidation')
const schema = require('./schema')
const {
  ERROR_MESSAGE,
  ProgramErrorCode,
  joiErrMsg,
} = require('../config/constant')

const handler = async function (context, req) {
  try {
    let data = req.body
    data.createdBy = context.userInfoUId
    data.clientUId = context.clientUId
    data = JSON.stringify(data)

    const result = await createProgram(data)

    if (result[0].OutputCode === 1) {
      context.res = {
        ...context.res,
        status: 200,
        body: {
          success: true,
          data: {
            programId: result[0].programId,
          },
        },
      }
    }
  } catch (error) {
    if (error.status === 422) {
      throw error
    } else if (error.status === 409) {
      throw error
    } else if (error.status !== 500) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error.message)
    }
  }
}

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
    ]),
    validateProgramReqBody,
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        const notMessageKeywords =
          !message.includes(ERROR_MESSAGE.CANNOT_BE) &&
          !message.includes(ERROR_MESSAGE.NOT_ALLOWED) &&
          !message.includes(ERROR_MESSAGE.INVERTED_PATTERN) &&
          !message.includes(ERROR_MESSAGE.IS_REQUIRED) &&
          !message.includes(ERROR_MESSAGE.MUST_BE_VALID) &&
          !message.includes(ERROR_MESSAGE.RESTRICTED_PATTERN)

        const entityType = message.includes('milestones')
          ? 'Milestone'
          : 'Phase'
        const allowedFields = ['name', 'startDate', 'endDate', 'eventDate']
        const errorField = allowedFields.find((field) =>
          message.includes(field)
        )
        const isDuplicateValue = message.includes('contains a duplicate value')

        switch (true) {
          case message.includes('milestones') && isDuplicateValue:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Milestone' + joiErrMsg.duplicateValue },
              ProgramErrorCode.DUPLICATE_MILESTONE
            )

          case message.includes('phases') && isDuplicateValue:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Phase' + joiErrMsg.duplicateValue },
              ProgramErrorCode.DUPLICATE_PHASE
            )

          case message.includes('phases') &&
            !message.includes('milestones') &&
            notMessageKeywords:
            throw new InvalidParamError(
              message,
              ProgramErrorCode.DUPLICATE_PHASE
            )
          case message.includes('milestones') && notMessageKeywords:
            throw new InvalidParamError(
              message,
              ProgramErrorCode.DUPLICATE_MILESTONE
            )

          case (message.includes('phases') || message.includes('milestones')) &&
            message.includes('must be in iso format'):
            throw new CustomError(message, 422, {
              success: false,
              error: `${entityType} ${errorField} must be in iso format`,
            })

          case errorField:
            throw new CustomError(message, 422, {
              success: false,
              error: `${entityType} ${errorField} is not allowed to be empty`,
            })
          default:
            if (
              message.includes(ERROR_MESSAGE.MUST_BE_VALID) ||
              message.includes(ERROR_MESSAGE.NOT_ALLOWED_EMPTY) ||
              message.includes(ERROR_MESSAGE.INVERTED_PATTERN) ||
              message.includes(ERROR_MESSAGE.NOT_VALID) ||
              message.includes('characters') ||
              message.includes(joiErrMsg.mandatoryField) ||
              message.includes(joiErrMsg.duplicateValue) ||
              message.includes(joiErrMsg.dropdownRequired) ||
              message.includes(joiErrMsg.invalidUId) ||
              message.includes(joiErrMsg.InvalidAlphaNumericInputMessage)
            ) {
              throw new CustomError(message, 422, {
                success: false,
                error: message,
              })
            } else {
              throw new CustomError(message, 400, {
                success: false,
                error: message,
              })
            }
        }
      },
    }),
    programSchemaValidation,
  ],
  handler,
  [],
  sequelize,
  redis
)
