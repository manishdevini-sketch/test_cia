const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  routeGuard,
  readGuard,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const {
  lastModifiedDetailsV3,
} = require('../controller/LastModifiedDetailsController')
const { FileTypeEnum, ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const handler = async function (context, req) {
  try {
    const { type, projectId } = req.body

    let response = null 
    if (type === FileTypeEnum.ClientConsent){
      response = await lastModifiedDetailsV3(type, null, null)
    }else{
       response = projectId
      ? await lastModifiedDetailsV3(type, projectId, null)
      : await lastModifiedDetailsV3(type, null, context.clientUId)
    }
    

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

  projectId: joi
    .string()
    .guid({ version: 'uuidv4' })
    .when('/type', {
      is: [
        FileTypeEnum.ChangeImpact,
        FileTypeEnum.Communication,
        FileTypeEnum.Stakeholder,
      ],
      then: joi.required(),
      otherwise: joi.optional(),
    }),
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
      extractValidationContentFromRequest: (_, req) => {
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

    clientRecordGuard(async (context,req) => {
      const {projectId}=req.body;
      if(projectId)
      {
        return retrieveClientUIdFromProjectUId(sequelize, projectId)
      }
      return Promise.resolve(context.clientUId)
    }),

    async (ctx, req) => {
      if (req.body.projectId) {
        await readGuard({
          sequelize,
          redis,
          getIds: (_, req) => [req.body.projectId],
          getLevel: () => 'PROJECT',
        })(ctx, req)
      }
    },
  ],
  handler,
  [],
  sequelize,
  redis
)
