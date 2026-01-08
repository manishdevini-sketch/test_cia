const {
    getReadCommunicationsV5,getReadCommunicationsV6
  } = require('../controller/ReadCommunicationsController');
  const {
    middleware,
    InternalError,
    BadRequestError,
    DataNotFound,
    InvalidParamError,
    routeGuard,
    API_ROLES,
    clientRecordGuard,
    readGuard,
    retrieveClientUIdFromProgramUId,
    retrieveClientUIdFromProjectUId,
    customJoi,
  } = require('@cp/common');
  const { requestValidation } = require('@senacor/azure-function-middleware');
  const constant = require('../constants/level.enum');
  const { ERROR_MESSAGE } = require('../config/constant');
  const { redis } = require('../redis');
  const sequelize = require('../config/database');
  const {
    getUserTablePreferences,
  } = require('../controller/UserTablePreferencesController');
  const { promisify } = require('util');
  const zlib = require('zlib');

  const gzip = promisify(zlib.gzip);
  
  const handler = async function (context, req) {
    try {
      const { userInfoUId } = context;
      const { id, level, activeColumns } = req.body;
      const params = { id, level, activeColumns, context };
      const tableConfig = await getUserTablePreferences(userInfoUId, level);
      const result = await getReadCommunicationsV6(params,tableConfig);

      const data = {
        success: true,
        data: result,
        tableConfig,
      }

      const compressed = await gzip(Buffer.from(JSON.stringify(data)));
      context.res = {
        body: compressed,
        isRaw: true // required to send the raw compressed buffer
      };
    } catch (error) {
      if (error.status === 404) {
        throw new DataNotFound('Id does not exist in DB');
      }
      throw new InternalError(error.message);
    }
  };

  const customHeaderMiddleware = async (context, req, next) => {
    context.res = context.res || {};
    context.res.headers = {
      ...context.res.headers, // Preserve existing headers
      'Content-Encoding': 'gzip', // Add your custom headers
    };
  };

  const schema = customJoi.object().keys({
    id: customJoi.string().guid({ version: 'uuidv4' }).required(),
    level: customJoi
      .string()
      .restrictedCharacter()
      .valid(constant.Level.Program, constant.Level.Project)
      .required(),
      activeColumns: customJoi.array().items(
        customJoi.object({
          name: customJoi.string().required()
        })
      ).optional()
  });
  
  module.exports = middleware(
    [
      routeGuard([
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
        extractValidationContentFromRequest: (context, req) => {
          return req.body;
        },
        transformErrorMessage: (message) => {
          if (message.includes(ERROR_MESSAGE.MUST_BE_VALID)) {
            throw new InvalidParamError(message);
          } else {
            throw new BadRequestError(message);
          }
        },
      }),
      clientRecordGuard(async (_ctx, req) => {
        const { level, id } = req.body;
        console.log("Level:", level, "ID:", id); 
        switch (level) {
          case constant.Level.Program:
            return retrieveClientUIdFromProgramUId(sequelize, id);
          case constant.Level.Project:
            return retrieveClientUIdFromProjectUId(sequelize, id);
          default:
            return Promise.resolve(undefined);
        }
      }),
      readGuard({
        sequelize,
        redis,
        getIds: (ctx, req) => [req.body.id], // The program or project ids to validate
        getLevel: (ctx, req) => req.body.level, // "PROGRAM" or "PROJECT"
      }),
      customHeaderMiddleware,
    ],
    handler,
    [],
    sequelize,
    redis,
  );
