const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  ERROR_LABEL,
  InternalError,
  InvalidParamError,
  middleware,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  writeGuard,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const { asyncAwaitHandler } = require('../utils/async-await-handler');
const { deleteCommunication } = require('../services/communications.service');
const sequelize = require('../config/database');
const { redis } = require('../redis');
const {
  invalidateCITableCache,
} = require('../utils/invalidate-ci-table-cache');

const handler = async function (context, req) {
  const projectUId = req.query.projectUId;
  const communicationUIds = req.query.communicationUIds
    .split(',')
    .map((id) => id.trim())
    .join(',');

  const { error } = await asyncAwaitHandler(
    deleteCommunication(context, communicationUIds),
  );

  if (error) {
    throw new InternalError(error.message);
  }

  context.res.body = {
    success: true,
    body: null,
  };

  invalidateCITableCache(context, projectUId);
};

const schema = joi.object().keys({
  projectUId: joi.string().guid().required(),
  communicationUIds: joi
    .string()
    .required()
    .custom((value) => {
      const ids = value.split(',').map((id) => id.trim());

      for (const id of ids) {
        const { error } = joi.string().guid().validate(id);
        if (error) {
          throw new BadRequestError(ERROR_LABEL.INVALID_DATA);
        }
      }

      return value;
    }),
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (_, req) => req.query,
      transformErrorMessage: (message) => {
        if (message.includes('must be')) throw new InvalidParamError(message);
        else throw new BadRequestError(message);
      },
    }),
    clientRecordGuard(async (_, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectUId);
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.query.projectUId],
      getLevel: () => 'PROJECT',
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
