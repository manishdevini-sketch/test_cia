const { getUpdatedDate } = require('../controller/CommunicationsController');
const {
  middleware,
  InternalError,
  BadRequestError,
  API_ROLES,
  routeGuard,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const sequelize = require('../config/database');
const { redis } = require('../redis');

const handler = async function (context, req) {
  try {
    const { templateName } = context.req.query;
    const response = await getUpdatedDate(context,templateName);
    context.res.body = {
      success: true,
      data: response,
    };
  } catch (error) {
    throw new InternalError(error.message);
  }
};

const querySchemas = joi.object().keys({
  templateName: joi.string().required(),
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.EnterpriseAdminEditor,
    ]),
    requestValidation(querySchemas, {
      extractValidationContentFromRequest: (context, req) => {
        return context.req.query;
      },
      transformErrorMessage: (message) => {
        throw new BadRequestError(message);
      },
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
