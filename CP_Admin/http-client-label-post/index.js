const { requestValidation } = require('@senacor/azure-function-middleware')
const { ERROR_MESSAGE } = require('../config/constant')
const { redis } = require('../redis')
const Joi = require('joi')
const sequelize = require('../config/database')
const {
  updateOrInsertClientLabelData,
} = require('../controller/ClientLabelController')
const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  routeGuard,
  API_ROLES,
  clientRecordGuard,
} = require('@cp/common')

const handler = async function (context, req) {
  try {
    const body = req.body.data

    const { userInfoUId } = context

    const clientUId = req.body.clientUId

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

const schema = Joi.object({
  data: Joi.array().items(
    Joi.object({
      field: Joi.string().max(256).required(),
      labelName: Joi.string().max(256).required(),
    }).required()
  ),
  createdModifiedBy: Joi.string().guid({ version: 'uuidv4' }),
  clientUId: Joi.string().guid({ version: 'uuidv4' }).required(),
}).required()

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
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.body.clientUId)
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
