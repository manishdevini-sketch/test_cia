const { errorMsg, supportedMimeTypes } = require('../config/constant');
const {
  middleware,
  InternalError,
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
  bulkUploadData,
} = require('../controller/CommunicationUploadController');
const {
  invalidateCITableCache,
} = require('../utils/invalidate-ci-table-cache');

const handler = async function (context, req) {
  try {
    const contentType = req.headers['content-type'];

    // Check if the content type is one of the supported types
    if (supportedMimeTypes.includes(contentType)) {
      const { fileName, clientId, projectId } = req.body;
      const responseObj = await bulkUploadData(
        fileName,
        clientId,
        projectId,
        context.userInfoUId,
        context
      );

      if (responseObj?.message === 'Failed') {
        throw new CustomError(responseObj?.message, 422, {
          error: responseObj?.errorFileName,
        });
      }

      context.res = {
        headers: {
          ...context.res.headers,
          'Content-Type': 'application/json',
        },
        body: {
          success: true,
          error: null,
        },
      };

      invalidateCITableCache(context, projectId);
    } else {
      const errorMessage = `Invalid content type: ${contentType}. Supported MIME types are: ${supportedMimeTypes.join(', ')}`;
      throw new CustomError(errorMessage, 400, {
        error: errorMessage,
      })
    }
  } catch (error) {
    if (error.status === 400) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message
      })
    }
    if (error.statusCode === 404) {
      throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
        success: false,
        error: errorMsg.FILENOTFOUND,
      });
    }
    if (error.status === 422) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.message == 'Failed' ? error.body.error : error.message,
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
