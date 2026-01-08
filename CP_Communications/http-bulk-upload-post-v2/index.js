const { errorMsg } = require('../config/constant');
const {
  middleware,
  InternalError,
  HttpStatusCodes,
  CustomError,
  routeGuard,
  API_ROLES,
  writeGuard,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common');
const sequelize = require('../config/database');
const { validatePayload } = require('../middleware/communicationSchema');
const { redis } = require('../redis');
const {
  bulkUploadDataV2,
} = require('../controller/CommunicationUploadController');
const {
  invalidateCITableCache,
} = require('../utils/invalidate-ci-table-cache');

const handler = async function (context, req) {
  try {
    const { fileName, clientId, projectId } = req.body;
    const {
      success,
      totalRecordToBeInserted,
      totalRecordInserted,
      totalFailedInserted,
      errorFileName,
    } = await bulkUploadDataV2(
      fileName,
      clientId,
      projectId,
      context.userInfoUId,
      context,
    );

    invalidateCITableCache(context, projectId);

    context.res = {
      headers: {
        ...context.res.headers,
        'Content-Type': 'application/json',
      },
      status: success
        ? HttpStatusCodes.OK
        : HttpStatusCodes.UNPROCESSABLE_ENTITY,
      body: {
        success,
        data: {
          totalRecordToBeInserted,
          totalRecordInserted,
          totalFailedInserted,
          errorFileName,
        },
      },
    };
  } catch (error) {
    if (error.statusCode === HttpStatusCodes.NOT_FOUND) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: errorMsg.FILENOTFOUND,
      });
    }
    if (error.status === HttpStatusCodes.UNPROCESSABLE_ENTITY) {
      throw new CustomError(error.body, error.status, {
        success: false,
        error: error.body.error ?? error.body.message,
      });
    }
    throw new InternalError(error.message);
  }
};

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    validatePayload,
    clientRecordGuard(async (ctx, req) => {
      return Promise.resolve(req.body.clientId);
    }),
    clientRecordGuard(async (ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.body.projectId);
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.body.projectId], // The program or project ids to validate
      getLevel: (ctx, req) => 'PROJECT', // "PROGRAM" or "PROJECT"
    }),
  ],

  handler,
  [],
  sequelize,
  redis,
);
