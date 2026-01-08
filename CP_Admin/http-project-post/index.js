const { createProject } = require('../controller/CreateProjectController')
const {
  API_ROLES,
  clientRecordGuard,
  CustomError,
  IDS_LEVEL,
  InternalError,
  InvalidParamError,
  middleware,
  readGuard,
  retrieveClientUIdFromProgramUId,
  routeGuard,
} = require('@cp/common')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const { requestValidation } = require('@senacor/azure-function-middleware')
const schema = require('./schema')
const {
  projectSchemaValidation,
  validateCreateProjectReqBody,
} = require('../middleware/projectSchemaValidation')
const {
  ERROR_MESSAGE,
  ProjectErrorCode,
  joiErrMsg,
} = require('../config/constant')

const handler = async function (context, req) {
  try {
    const data = req.body
    data.createdBy = context.userInfoUId

    const response = await createProject(data, context)
    const lastElement = response[0].length - 1
    const res = response[0][lastElement].Error
      ? JSON.parse(response[0][lastElement].Error)
      : JSON.parse(response[0][lastElement].Output_JSON)

    if (response[0][lastElement].Error) {
      throw new CustomError(res[0].message, res[0].status, {
        success: false,
        message: res[0].message,
      })
    } else {
      context.res = {
        headers: {
          ...context.res.headers,
          'Content-Type': 'application/json',
        },
        status: 200,
        body: {
          success: true,
          data: {
            projectId: res[0].projectUId,
          },
        },
      }
    }
  } catch (error) {
    if (error.status === 409) {
      throw new CustomError(
        error.message,
        error.status,
        {
          success: false,
          error: error.body.message,
        },
        error.body.errorCode
      )
    } else if (error.status && error.status !== 500) {
      throw new CustomError(error.body.message, error.status, {
        success: false,
        error: error.body.message,
      })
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
      API_ROLES.ProgramEditor,
    ]),
    validateCreateProjectReqBody,
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        const notMessageKeywords =
          !message.includes(ERROR_MESSAGE.CANNOT_BE) &&
          !message.includes(ERROR_MESSAGE.NOT_ALLOWED) &&
          !message.includes(ERROR_MESSAGE.INVERTED_PATTERN) &&
          !message.includes(ERROR_MESSAGE.IS_REQUIRED) &&
          !message.includes(ERROR_MESSAGE.MUST_BE_VALID)&&
          !message.includes(ERROR_MESSAGE.RESTRICTED_PATTERN)
      
        const entityType = message.includes('milestones') ? 'Milestone' : 'Phase';
        const allowedFields = ['name', 'startDate', 'endDate', 'eventDate'];
        const errorField = allowedFields.find(field => message.includes(field));
        const isDuplicateValue = message.includes('contains a duplicate value');
        const invalidAlphaNumeric = message.includes(joiErrMsg.InvalidAlphaNumericInputMessage);
      
        switch (true) {
          case message.includes('milestones') && isDuplicateValue && !invalidAlphaNumeric:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Milestone' + joiErrMsg.duplicateValue },
              ProjectErrorCode.DUPLICATE_MILESTONE
            )
                
          case message.includes('phases') && isDuplicateValue:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Phase' + joiErrMsg.duplicateValue },
              ProjectErrorCode.DUPLICATE_PHASE
            )
               
          case message.includes('phases') && !message.includes('milestones') && notMessageKeywords:
            throw new CustomError(message, 422, {
              success: false,
              error: message,
            })           
      
          case message.includes('milestones') && notMessageKeywords:
            throw new InvalidParamError(
              message,
              ProjectErrorCode.DUPLICATE_MILESTONE
            )          
      
          case message.includes('workstreams') && notMessageKeywords:
            throw new CustomError(
              message,
              409,
              { success: false, error: 'Workstreams' + joiErrMsg.duplicateValue },
              ProjectErrorCode.DUPLICATE_WORKSTREAM
            )           
      
          case (message.includes('phases') || message.includes('milestones')) && message.includes('must be in iso format'):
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
              message.includes(joiErrMsg.invalidUId)||
              message.includes(joiErrMsg.InvalidAlphaNumericInputMessage) ||
              message.includes(joiErrMsg.InvalidSpacesAlphaNumericInputMessage)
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
    projectSchemaValidation,
    clientRecordGuard(async (_ctx, req) => {
      return await retrieveClientUIdFromProgramUId(
        sequelize,
        req.body.programId
      )
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.body.programId],
      getLevel: () => IDS_LEVEL.Program,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
