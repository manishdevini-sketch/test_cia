const { requestValidation } = require('@senacor/azure-function-middleware')
const { ERROR_MESSAGE } = require('../config/constant')
const { redis } = require('../redis')
const sequelize = require('../config/database')
const {
  updateOrInsertClientLabelData,
} = require('../controller/ClientLabelController')
const {
  middleware,
  InternalError,
  BadRequestError,
  routeGuard,
  API_ROLES,
  clientRecordGuard,
  CustomError,
  customJoi,
} = require('@cp/common')

const handler = async function (context, req) {
  try {
    const body = req.body.data

    const { userInfoUId } = context

    const clientUId = req.body.clientId

    const result = await updateOrInsertClientLabelData(
      body,
      userInfoUId,
      clientUId
    )

    context.res.body = {
      success: true,
      data: result,
    }
  } catch (err) {
    throw new InternalError(err.message)
  }
}

const schema = customJoi
  .object({
    data: customJoi.array().items(
      customJoi
        .object({
          field: customJoi.string().restrictedCharacter().max(256).required(),
          labelName: customJoi
            .string()
            .restrictedCharacter()
            .max(256)
            .required(),
        })
        .required()
    ),
    createdModifiedBy: customJoi.string().guid({ version: 'uuidv4' }),
    clientId: customJoi.string().guid({ version: 'uuidv4' }).required(),
  })
  .required()

module.exports = middleware(
  [
    routeGuard([API_ROLES.EnterpriseAdminEditor]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => {
        return {
          ...req.body,
          createdModifiedBy: context.userInfoUId,
        }
      },
      transformErrorMessage: (message) => {
        if (
          message.includes(ERROR_MESSAGE.RESTRICTED_PATTERN))
          {
            throw new CustomError(ERROR_MESSAGE.NOT_ALLOWED_PATTERN, 422, {
              success: false,
              error: ERROR_MESSAGE.NOT_ALLOWED_PATTERN,
            }) 
          }
        if (
          message.includes(ERROR_MESSAGE.MUST_BE_VALID)
        ) {
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          })
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.body.clientId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
