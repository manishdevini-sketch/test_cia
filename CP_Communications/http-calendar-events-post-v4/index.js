const {
  getReadCommunicationsV4,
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
  customJoi
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const constant = require('../constants/level.enum');
const { ERROR_MESSAGE, joiErrMsg } = require('../config/constant');
const { redis } = require('../redis');
const sequelize = require('../config/database');
const moment = require('moment');
const { hasValidDate } = require('../utils/utlis');

const handler = async function (context, req) {
  try {
    const { id, level } = req.body;
    const startDate = req.body.startDate;
    const endDate = req.body.endDate;
    const workstreams = req.body.workstreamIds || '';
    const level04Ids = req.body.level04Ids || '';
    const location1Ids = req.body.location1Ids || '';
    const location2Ids = req.body.location2Ids || '';
    const location3Ids = req.body.location3Ids || '';
    const businessProcessLevel1Ids = req.body.businessProcessLevel1Ids || '';
    const businessProcessLevel2Ids = req.body.businessProcessLevel2Ids || '';
    const businessProcessLevel3Ids = req.body.businessProcessLevel3Ids || '';

    const readCommunicationParams={context,
      id,
      level,
      startDate,
      endDate,
      workstreams,
      level04Ids,
      location1Ids,
      location2Ids,
      location3Ids,
      businessProcessLevel1Ids,
      businessProcessLevel2Ids,
      businessProcessLevel3Ids,}

    const result = await getReadCommunicationsV4(
      readCommunicationParams
    );
    context.res.body = {
      success: true,
      data: result,
    };
  } catch (error) {
    if (error.status === 404) {
      throw new DataNotFound('Id does not exit in DB');
    }
    throw new InternalError(error.message);
  }
};

const startDate = 'Start Date';
const schema = customJoi.object().keys({
  id: customJoi.string().guid({ version: 'uuidv4' }).required(),
  level: customJoi
    .string().restrictedCharacter()
    .valid(constant.Level.Program, constant.Level.Project)
    .required(),
    startDate: customJoi
    .string()
    .custom((value, helpers) => {
      if (hasValidDate(value) === false) {
        return helpers.error('any.invalidDate');
      }
      return value;
    })
    .required()
    .invalid(null)
    .messages({
      'string.base': startDate + joiErrMsg.string,
      'any.invalid': startDate + joiErrMsg.null,
      'any.invalidDate': startDate + joiErrMsg.validDate,
      'any.required': startDate + joiErrMsg.requiredField,
      'string.empty': startDate + joiErrMsg.empty,
    }),
  endDate: customJoi
    .string()
    .custom((value, helpers) => {
      if (hasValidDate(value) === false) {
        return helpers.error('any.invalidDate');
      }
      const date = moment(value);
      const startDateField = helpers.state.ancestors[0].startDate;
      const startDate = startDateField ? moment(startDateField) : null;
      if (startDate && date.isBefore(startDate)) {
        return helpers.error('any.greaterThan');
      }
      return value;
    })
    .required()
    .allow(null)
    .messages({
      'any.required': 'End Date' + joiErrMsg.requiredField,
      'string.base': 'End Date' + joiErrMsg.string,
      'any.invalidDate': 'End Date' + joiErrMsg.validDate,
      'any.greaterThan': joiErrMsg.endDateGreaterThanStartDate,
      'string.empty': 'End Date' + joiErrMsg.empty,
    }),
  workstreamIds: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  level04Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location1Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location2Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  location3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel1Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel2Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
  businessProcessLevel3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }))
    .optional(),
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
  ],
  handler,
  [],
  sequelize,
  redis,
);
