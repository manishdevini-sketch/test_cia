const {
  templateExportV2,
  insertBulkDownloadHistory,
} = require('../controller/ChangeImpactDownloadController')
const {
  middleware,
  InternalError,
  BadRequestError,
  CustomError,
  DataNotFound,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  readGuard,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  ForbiddenError,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const mssqlDB = require('../config/mssqldatabase')

const contentTypeFile = async (ctx, res) => {
  const { projectName } = ctx.req
  if (Buffer.isBuffer(ctx.res.body)) {
    const filename = `ChangeImpacts_${projectName}.xlsm`
    ctx.res.headers = {
      'Content-Type': 'application/vnd.ms-excel',
      'Content-Disposition': `attachment; filename=${filename}`,
    }
  }
}
const handler = async function (context, req) {
  context.log.info('Getting Change Impact template data request.')

  try {
    const { clientId, projectId } = context.req.query

    const queryProject = `select name, programUID from project where projectuid='${projectId}' 
      and rowstatusuid='00100000-0000-0000-0000-000000000000'`;

    const projectName = await mssqlDB.executeQuery(queryProject);

    const queryProgram = `select name from program where programUID='${projectName[0]?.programUID}' 
    and rowstatusuid='00100000-0000-0000-0000-000000000000'`;
  
    const  programName = await mssqlDB.executeQuery(queryProgram);
    context.req.projectName = projectName[0]?.name

    const userInfoUid = context.userInfoUId
    const id = projectId
    const response = await templateExportV2(
      {
        clientId,
        id,
        userInfoUid,
        projectName: projectName[0]?.name,
        programName: programName[0]?.name,
      },
      context
    )
  
    await insertBulkDownloadHistory(context, mssqlDB, id, userInfoUid)

    context.res.body = response.fileBuffer
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('ProgramId does not exist in DB')
    }
    if (error.status == 403) {
      throw new ForbiddenError('Client is different')
    }
    if (error.status === 422) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error,
      })
    }
    console.log('error', error)
    throw new InternalError(error.message,)
  }
}

const querySchemas = joi.object().keys({
  projectId: joi.string().guid({ version: 'uuidv4' }).required(),
  clientId: joi.string().guid({ version: 'uuidv4' }).required(),
})

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,

      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(querySchemas, {
      extractValidationContentFromRequest: (context, req) => {
        return req.query
      },
      transformErrorMessage: (message) => {
        if (
          typeof message === 'string' &&
          (message.includes(constant.ERROR_MESSAGE.NOT_ALLOWED) ||
            message.includes(constant.ERROR_MESSAGE.IS_REQUIRED))
        ) {
          throw new BadRequestError(message)
        } else {
          throw new InvalidParamError(message)
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.query.clientId)
    }),
    clientRecordGuard(async (ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.projectId],
      getLevel: (ctx, req) => IDS_LEVEL.Project,
    }),
  ],
  handler,
  [contentTypeFile],
  sequelize,
  redis
)

// Export contentTypeFile for unit testing
module.exports.contentTypeFile = contentTypeFile
