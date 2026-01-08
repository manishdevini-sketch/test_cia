const {
  insertBulkDownloadHistory,
  templateExportV2,
} = require('../controller/CommunicationDownloadController');
const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  DataNotFound,
  routeGuard,
  readGuard,
  IDS_LEVEL,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
  API_ROLES,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const constant = require('../config/constant');
const sequelize = require('../config/database');
const { redis } = require('../redis');
const mssqlDB = require('../config/mssqldatabase');

const contentTypeFile = (ctx, res) => {
  const { projectName } = ctx.req;
  ctx.res.headers = {
    'Content-Type': 'application/vnd.ms-excel',
    'Content-Disposition': `attachment; filename=${constant.TemplateNameDownload.split('.')[0]}_${projectName}.xlsm`,
  };
};

const handler = async function (context, req) {
  try {
    const { projectId, clientId } = context.req.query;
    const projectQuery = `select name, ProgramUId from project where projectuid='${projectId}' and rowstatusuid='00100000-0000-0000-0000-000000000000'`;
    let projectName = await mssqlDB.executeQuery(projectQuery);

    
    const programQuery = `select name from program where programuid='${projectName[0].ProgramUId}'
            and rowstatusuid='00100000-0000-0000-0000-000000000000'`
    
    let programName = await mssqlDB.executeQuery(programQuery);

    projectName = projectName[0]?.name;
    programName = programName[0]?.name;

    context.req.projectName = projectName;

    const userInfoUid = context.userInfoUId;
    const id = projectId;
    const response = await templateExportV2(
      {
        clientId,
        id,
        userInfoUid,
        projectName,
        programName
      },
      context,
    );

    await insertBulkDownloadHistory(context, mssqlDB, id, userInfoUid);

    context.res.body = response.fileBuffer;
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('Id does not exist in DB');
    }
    throw new InternalError(error.message);
  }
};

const querySchemas = joi.object().keys({
  projectId: joi.string().guid({ version: 'uuidv4' }).required(),
  clientId: joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.OrganizationEditor,
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(querySchemas, {
      extractValidationContentFromRequest: (context, req) => {
        return context.req.query;
      },
      transformErrorMessage: (message) => {
        if (message.includes(constant.ERROR_MESSAGE.MUST_BE_VALID)) {
          throw new InvalidParamError(message);
        } else {
          throw new BadRequestError(message);
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.query.clientId);
    }),
    clientRecordGuard(async (ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId);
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
  redis,
);
