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
  ForbiddenError,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const { deleteCommunicationV2 } = require('../services/communications.service')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const {
  invalidateCommTemplateDownloadCache,
} = require('../utils/invalidate-comm-template-download-cache');
const {invalidateCommsTableCache} = require('../utils/invalidate-comms-table-cache')

const handler = async function (context, req) {
  try {
  const communicationIds = req.query.communicationIds
    .split(',')
    .map((id) => id.trim())
    .join(',')

  const result  = await deleteCommunicationV2(context, communicationIds)
if (result[0]?.Error) {
  const error = result[0]?.Error ? JSON.parse(result[0].Error) : null;
    if (error && Array.isArray(error) && error.length > 0 && error[0].status === 403) {
      throw new ForbiddenError();
    }
}
invalidateCommTemplateDownloadCache(context, context.clientUId, req.query.projectId);
await invalidateCommsTableCache(context, req.query.projectId)
  context.res.body = {
    success: true,
    body: null,
  }
}
catch(error){
  if(error.status==403){
    throw new ForbiddenError();
  }else{
    throw new InternalError();
  }
}
}

const schema = joi.object().keys({
  projectId: joi.string().guid().required(),
  communicationIds: joi
    .string()
    .required()
    .custom((value) => {
      const ids = value.split(',').map((id) => id.trim())

      for (const id of ids) {
        const { error } = joi.string().guid().validate(id)
        if (error) {
          throw new BadRequestError(ERROR_LABEL.INVALID_DATA)
        }
      }

      return value
    }),
})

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
        if (message.includes('must be')) throw new InvalidParamError(message)
        else throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (_, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.query.projectId],
      getLevel: () => 'PROJECT',
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
