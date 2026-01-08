const {
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  readGuard,
  retrieveClientUIdFromProgramUId,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  customJoi = require('joi'),  // ✅ Fallback to Joi if customJoi is undefined
} = require('@cp/common');

const { middleware } = require('@cp/common/src/middleware');
const { requestValidation } = require('@senacor/azure-function-middleware');
const Constant = require('../config/constant');
const sequelize = require('../config/database');
const { redis } = require('../redis');
const { getHeatmapModelDetails } = require('../services/change-impact-summary.service');
const mssql = require('../config/mssqldatabase');

console.log('customJoi:', customJoi); // ✅ Debugging step to check if customJoi is defined

const handler = async function (context) {
  try {
    const { id, level, shgId, shgLevel } = context.req.query;

    if (!id || !level || !shgId || !shgLevel) {
      context.res = {
        status: 400,
        body: {
          success: false,
          message: 'Missing required parameters',
        },
      };
      return;
    }

    const result = await getHeatmapModelDetails({
      id,
      level,
      shgId,
      shgLevel,
      sequelize,
      context,
    });

    context.res = {
      status: 200,
      body: { success: true, data: result },
    };
  } catch (error) {
    context.res = {
      status: 500,
      body: {
        success: false,
        message: error.message || 'Internal Server Error',
      },
    };
  }
};

// Custom validation for multiple IDs
const customStringArrayValidator = (value, helpers) => {
  if (typeof value !== 'string') {
    throw new BadRequestError('Invalid input type');
  }

  if (!/^[A-Za-z0-9,-]+$/.test(value)) {
    throw new BadRequestError('Invalid characters in input');
  }

  const array = value.split(',');

  for (const item of array) {
    const { error } = customJoi.string().guid({ version: 'uuidv4' }).validate(item);
    if (error) {
      throw new BadRequestError('Invalid UUID format');
    }
  }

  return array;
};
const schema = customJoi.object().keys({
  id: customJoi.custom(customStringArrayValidator).required(),
  shgId: customJoi.custom(customStringArrayValidator).required(),
  level: customJoi
    .string()
    .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
    .required(),
  shgLevel: customJoi.number().valid(1, 2, 3, 4, 5).required(),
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
      extractValidationContentFromRequest: (context, req) => ({ ...req.query }),
      transformErrorMessage: (message) => {
        if (
          message.includes(Constant.ERROR_MESSAGE.NOT_ALLOWED) ||
          message.includes(Constant.ERROR_MESSAGE.IS_REQUIRED) ||
          message.includes('security risk')
        ) {
          throw new BadRequestError(message);
        } else {
          throw new InvalidParamError(message);
        }
      },
    }),
    clientRecordGuard(async (ctx, req) => {
      const ids = req.query.id.split(',');
      if (ids.length === 1) {
        return req.query.level === IDS_LEVEL.Program
          ? retrieveClientUIdFromProgramUId(sequelize, ids[0])
          : retrieveClientUIdFromProjectUId(sequelize, ids[0]);
      }
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => req.query.id.split(','),
      getLevel: (ctx, req) => req.query.level,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
);
