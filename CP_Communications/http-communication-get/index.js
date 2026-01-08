/* istanbul ignore file */
const {
  getCommunicationDetails,
} = require('../controller/CommunicationDetailsController');
const { requestValidation } = require('@senacor/azure-function-middleware');
const { ERROR_MESSAGE } = require('../config/constant');
const { redis } = require('../redis');
const joi = require('joi');
const sequelize = require('../config/database');
const {
  routeGuard,
  InternalError,
  BadRequestError,
  API_ROLES,
  middleware,
  InvalidParamError,
  CustomError,
} = require('@cp/common');

const handler = async function (context, req) {
  try {
    const { id } = req.params;

    const response = await getCommunicationDetails(id, context.clientUId);

    context.res.body = {
      success: true,
      data: response,
    };
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body);
    }
    throw new InternalError(error.message);
  }
};

const schema = joi.object().keys({
  id: joi
    .string()
    .guid({
      version: ['uuidv4'],
    })
    .required(),
});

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
      extractValidationContentFromRequest: (context, req) => req.params,
      transformErrorMessage: (message) => {
        if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message);
        } else {
          throw new BadRequestError(message);
        }
      },
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
