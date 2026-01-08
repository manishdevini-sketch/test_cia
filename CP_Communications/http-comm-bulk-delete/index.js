const {
  API_ROLES,
  BadRequestError,
  clientRecordGuard,
  InternalError,
  InvalidParamError,
  middleware,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  writeGuard,
  ForbiddenError,
  customJoi,
  retrieveClientUIdFromProgramUId
} = require('@cp/common')
const constant = require('../config/constant');
const constantVal = require('../constants/level.enum');
const { requestValidation } = require('@senacor/azure-function-middleware')
const { deleteCommunicationV2 } = require('../services/communications.service')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const {
  invalidateCommTemplateDownloadCache,
} = require('../utils/invalidate-comm-template-download-cache');
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache');
const {invalidateCommsTableCache} = require('../utils/invalidate-comms-table-cache')
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache')


const handler = async function (context, req) {
  try {
  const communicationIds = req.body.communicationIds.join(',')
  const result  =await deleteCommunicationV2(context, communicationIds)
  
if (result?.[0]?.Error) {
  const error = result[0]?.Error ? JSON.parse(result[0].Error) : null;
    if (error && Array.isArray(error) && error.length > 0 && error[0].status === 403) {
      throw new ForbiddenError();
    }
}
invalidateCommTemplateDownloadCache(context, context.clientUId, req.body.id);
await invalidateCommsTableCache(context, req.body.id)
await invalidateFilterMetadataCache(req.body.id)
await invalidateSHTableCache(context.clientUId, req.body.id)

  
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

const schema = customJoi.object().keys({
  communicationIds:customJoi.array()
  .min(1)
  .invalid(null)
  .items(
    customJoi.string()
      .guid()
      .invalid(null, '')
      .message({
        'string.guid': 'communicationIds' + constant.joiErrMsg.validGUID,
      }),
  )
  .required()
  .messages({
    'any.required': 'communicationIds' + constant.joiErrMsg.requiredField,
    'array.min': 'communicationIds' + constant.joiErrMsg.empty,
    'any.invalid': 'communicationIds' + constant.joiErrMsg.null,
    'array.base': 'communicationIds' + constant.joiErrMsg.array,
  }),
  id: customJoi.string().guid({ version: 'uuidv4' }).required(),
  level: customJoi
    .string().restrictedCharacter()
    .valid(constantVal.Level.Program, constantVal.Level.Project)
    .required()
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
      extractValidationContentFromRequest: (_, req) => req.body,
      transformErrorMessage: (message) => {
        if (message.includes('must be')) throw new InvalidParamError(message)
        else throw new BadRequestError(message)
      },
    }),
    clientRecordGuard(async (_, req) => {
      const { level, id } = req.body;
      switch (level) {
        case constantVal.Level.Program:
          return retrieveClientUIdFromProgramUId(sequelize, id);
        case constantVal.Level.Project:
          return retrieveClientUIdFromProjectUId(sequelize, id);
        default:
          return Promise.resolve(undefined);
      }      }),
    writeGuard({
      sequelize,
      redis,
      getIds: (_, req) => [req.body.id],
      getLevel: (_, req) => req.body.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
