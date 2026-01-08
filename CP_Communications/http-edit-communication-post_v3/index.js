const { updateCommunicationV3 } = require('../services/communications.service');
const {
  middleware,
  CustomError,
  InternalError,
  routeGuard,
  API_ROLES,
  writeGuard,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
  customJoi
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const { Status } = require('../constants/status.enum');
const { Content } = require('../constants/content.enum');
const { Frequency } = require('../constants/frequency.enum');
const { InternalExternal } = require('../constants/internal-external.enum');
const { Channel } = require('../constants/channel.enum');
const { redis } = require('../redis');
const sequelize = require('../config/database');
const { asyncAwaitHandler } = require('../utils/async-await-handler');
const { errorMsg } = require('../config/constant');
const {
  invalidateCITableCache,
} = require('../utils/invalidate-ci-table-cache');
const moment = require('moment');
const constant = require('../config/constant');
const {
  invalidateCommTemplateDownloadCache,
} = require('../utils/invalidate-comm-template-download-cache');
const { hasValidDate } = require('../utils/utlis')
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache')

const handler = async (context, req) => {
  try {
    const data = req.body;
    if (data.startDate.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/))
      data.startDate = `${data.startDate}:00`;
    if (data.endDate && data.endDate.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/))
      data.endDate = `${data.endDate}:00`;
    const projectId = req.query.projectId;
    const communicationId = req.query.communicationId;
    data.modifiedBy = context.userInfoUId;
    const clientId = req.params.clientUId; // comes from client record guard

    const { response, error } = await asyncAwaitHandler(
      updateCommunicationV3(projectId, communicationId, data, context),
    );

    if (!response && error) {
      throw new CustomError(error.message, error.status, {
        success: false,
        message: error.message,
      });
    }

    const lastElement = response[0].length - 1;
    const res = response[0][lastElement].Error
      ? JSON.parse(response[0][lastElement].Error)
      : JSON.parse(response[0][lastElement].Output_JSON);

    if (response[0][lastElement].Error) {
      throw new CustomError(res[0].message, res[0].status, {
        success: false,
        message: res[0].message,
      });
    } else {
      context.res = {
        headers: {
          ...context.res.headers,
          'Content-Type': 'application/json',
        },
        status: 200,
        body: {
          success: true,
        },
      };
      invalidateCITableCache(context, projectId);
      invalidateCommTemplateDownloadCache(context, clientId, projectId);
      await invalidateFilterMetadataCache(projectId);
    }
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, {
        success: false,
        error: error.status == 500 ? errorMsg.MSG500 : error.message,
      });
    }
    throw new InternalError(error.message);
  }
};

const startDate = 'Start Date';
const communicationSchema = {
  projectId: customJoi.string()
    .guid()
    .required()
    .messages({
      'string.guid': 'projectId' + constant.joiErrMsg.validGUID,
      'any.required': 'projectId' + constant.joiErrMsg.requiredField,
      'string.empty': 'projectId' + constant.joiErrMsg.empty,
    }),
  communicationId: customJoi.string()
    .guid()
    .required()
    .messages({
      'string.guid': 'communicationId' + constant.joiErrMsg.validGUID,
      'any.required': 'communicationId' + constant.joiErrMsg.requiredField,
      'string.empty': 'communicationId' + constant.joiErrMsg.empty,
    }),
  title: customJoi
    .string()
    .restrictedCharacter()
    .max(240)
    .min(1)
    .invalid(null)
    .pattern(constant.ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .custom((value, helpers) => {
      if (value.includes('|')) {
        return helpers.error('any.pipe');
      }
      else
      return value;
    })
    .required()
    .messages({
      'any.invalid': 'title' + constant.joiErrMsg.null,
      'string.max': 'title' + constant.joiErrMsg.max240,
      'any.required': 'title' + constant.joiErrMsg.requiredField,
      'string.empty': 'title' + constant.joiErrMsg.empty,
      'string.base': 'title' + constant.joiErrMsg.string,
      'string.pattern.base':
        'title ' + constant.errorMsg.InvalidAlphaNumericInputMessage,
      'string.pattern.invert.base': 'title' + constant.joiErrMsg.empty,
      'any.pipe':  constant.errorMsg.PipeCharacter+' Title'
    }),
  description: customJoi
    .string()
    .restrictedCharacter()
    .max(2000)
    .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .invalid(null)
    .messages({
      'any.required': 'description' + constant.joiErrMsg.requiredField,
      'any.invalid': 'description' + constant.joiErrMsg.null,
      'string.max': 'description' + constant.joiErrMsg.max2000,
      'string.empty': 'description' + constant.joiErrMsg.empty,
      'string.base': 'description' + constant.joiErrMsg.string,
      'string.pattern.base':
        'description ' +
        constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
      'string.pattern.invert.base': 'description' + constant.joiErrMsg.empty,
    }),
  status: customJoi
    .string()
    .valid(
      Status.NotStarted,
      Status.InProgress,
      Status.UnderReview,
      Status.SentforApproval,
      Status.Completed,
      Status.Descoped,
    )
    .required()
    .messages({
      'any.required': 'status' + constant.joiErrMsg.requiredField,
      'any.only': constant.joiErrMsg.dropdown + 'status',
    }),
  channel: customJoi
    .string()
    .valid(...Object.values(Channel))
    .required()
    .messages({
      'any.required': 'channel' + constant.joiErrMsg.requiredField,
      'any.only': constant.joiErrMsg.dropdown + 'channel',
    }),
  content: customJoi.array()
    .items(customJoi.valid(...Object.values(Content)))
    .min(1)
    .required()
    .invalid(null)
    .messages({
      'array.min': 'content' + constant.joiErrMsg.empty,
      'any.required': 'content' + constant.joiErrMsg.requiredField,
      'any.invalid': 'content' + constant.joiErrMsg.null,
      'any.only': constant.joiErrMsg.dropdown + 'content',
      'array.base': 'content' + constant.joiErrMsg.array,
    }),
  owner: customJoi.array()
    .items(
      customJoi
        .string()
        .restrictedCharacter()
        .max(240)
        .invalid(null, '')
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .pattern(/^\s+$/, { invert: true })
        .custom((value, helpers) => {
          if (value.includes('|')) {
            return helpers.error('any.pipe');
          }
          else
          return value;
        })
        .messages({
          'string.base': 'owner' + constant.joiErrMsg.string,
          'string.empty': 'owner' + constant.joiErrMsg.empty,
          'string.pattern.base':
            'owner ' + constant.errorMsg.InvalidAlphaNumericInputMessage,
          'string.pattern.invert.base': 'owner' + constant.joiErrMsg.empty,
          'string.max': 'Owner name' + constant.joiErrMsg.max240,
          'any.invalid': 'owner' + constant.joiErrMsg.nullEmpty,
          'any.pipe':  constant.errorMsg.PipeCharacter+' Title'
        }),
    )
    .invalid(null, '')
    .max(20)
    .optional()
    .messages({
      'array.max': constant.joiErrMsg.max20Owners,
      'any.invalid': 'owner' + constant.joiErrMsg.array,
    }),
  startDate: customJoi.string()
  .custom((value, helpers) => {
    if (hasValidDate(value) === false) {
      return helpers.error('any.invalidDate')
    }
    return value
  }).required()
    .invalid(null)
    .messages({
      'string.base': startDate + constant.joiErrMsg.string,
      'any.invalid': startDate + constant.joiErrMsg.null,
      'any.invalidDate': startDate + constant.joiErrMsg.validDate,
      'any.required': startDate + constant.joiErrMsg.requiredField,
      'string.empty': startDate + constant.joiErrMsg.empty,
    }),
  endDate: customJoi.string()
    .custom((value, helpers) => {
      if (hasValidDate(value) === false) {
        return helpers.error('any.invalidDate')
      }
      const date = moment(value);
      const startDateField = helpers.state.ancestors[0].startDate;
      const startDate = startDateField ? moment(startDateField) : null;
      if (startDate && date.isBefore(startDate)) {
        return helpers.error('any.greaterThan');
      }
      return value;
    })
    .optional()
    .allow(null)
    .messages({
      'string.base': 'End Date' + constant.joiErrMsg.string,
      'any.invalidDate': 'End Date' + constant.joiErrMsg.validDate,
      'any.greaterThan': constant.joiErrMsg.endDateGreaterThanStartDate,
      'string.empty': 'End Date' + constant.joiErrMsg.empty,
    }),
  frequency: customJoi.valid(Frequency.One_Time)
    .allow(null)
    .messages({
      'any.only': constant.joiErrMsg.dropdown + 'frequency',
    }),
  level04Ids: customJoi.array()
    .min(1)
    .invalid(null)
    .items(
      customJoi.string()
        .guid()
        .invalid(null, '')
        .message({
          'string.guid': 'level04Ids' + constant.joiErrMsg.validGUID,
        }),
    )
    .required()
    .messages({
      'any.required': 'level04Ids' + constant.joiErrMsg.requiredField,
      'array.min': 'level04Ids' + constant.joiErrMsg.empty,
      'any.invalid': 'level04Ids' + constant.joiErrMsg.null,
      'array.base': 'level04Ids' + constant.joiErrMsg.array,
    }),
  changeImpactIds: customJoi.array()
    .items(
      customJoi.string()
        .guid()
        .invalid(null, '')
        .message({
          'string.guid': 'changeImpactIds' + constant.joiErrMsg.validGUID,
        }),
    )
    .allow(null)
    .messages({
      'any.invalid': 'changeImpactIds' + constant.joiErrMsg.null,
      'array.base': 'changeImpactIds' + constant.joiErrMsg.array,
    }),
  priority: customJoi
    .string()
    .valid('Yes', 'No')
    .required()
    .messages({
      'any.required': 'priority' + constant.joiErrMsg.requiredField,
      'any.only': constant.joiErrMsg.dropdown + 'priority',
    }),
  approver: customJoi.array()
    .items(
      customJoi
        .string()
        .restrictedCharacter()
        .max(240)
        .allow(null)
        .invalid(null, '')
        .pattern(constant.ALPHA_NUMERIC_PATTERN)
        .pattern(/^\s+$/, { invert: true })
        .custom((value, helpers) => {
          if (value.includes('|')) {
            return helpers.error('any.pipe');
          }
          else
          return value;
        })
        .messages({
          'string.base': 'approver' + constant.joiErrMsg.string,
          'string.max': 'Approver name' + constant.joiErrMsg.max240,
          'string.empty': 'approver' + constant.joiErrMsg.empty,
          'string.pattern.base':
            'approver ' + constant.errorMsg.InvalidAlphaNumericInputMessage,
          'string.pattern.invert.base': 'approver' + constant.joiErrMsg.empty,
          'any.invalid': 'approver' + constant.joiErrMsg.nullEmpty,
          'any.pipe':  constant.errorMsg.PipeCharacter+' Title'
        }),
    )
    .max(20)
    .invalid(null, '')
    .optional()
    .messages({
      'array.max':  constant.joiErrMsg.max20Approvers,
      'any.invalid': 'approver' + constant.joiErrMsg.array,
    }),
  sender: customJoi
    .string()
    .restrictedCharacter()
    .max(240)
    .trim()
    .min(1)
    .pattern(constant.ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .invalid(null)
    .messages({
      'any.required': 'sender' + constant.joiErrMsg.requiredField,
      'string.base': 'sender' + constant.joiErrMsg.string,
      'any.invalid': 'sender' + constant.joiErrMsg.null,
      'string.max': 'sender' + constant.joiErrMsg.max240,
      'string.empty': 'sender' + constant.joiErrMsg.empty,
      'string.pattern.base':
        'sender ' + constant.errorMsg.InvalidAlphaNumericInputMessage,
      'string.pattern.invert.base': 'sender' + constant.joiErrMsg.empty,
    }),
  locations: customJoi.object({
    level1Ids: customJoi.array()
      .items(
        customJoi.string()
          .guid()
          .invalid(null, '')
          .message({
            'string.guid': 'level1Ids' + constant.joiErrMsg.validGUID,
          }),
      )
      .allow(null)
      .messages({
        'any.invalid': 'level1Ids' + constant.joiErrMsg.null,
        'array.base': 'level1Ids' + constant.joiErrMsg.array,
      }),
    level2Ids: customJoi.array()
      .items(
        customJoi.string()
          .guid()
          .invalid(null, '')
          .message({
            'string.guid': 'level2Ids' + constant.joiErrMsg.validGUID,
          }),
      )
      .allow(null)
      .messages({
        'any.invalid': 'level2Ids' + constant.joiErrMsg.null,
        'array.base': 'level2Ids' + constant.joiErrMsg.array,
      }),
    level3Ids: customJoi.array()
      .items(
        customJoi.string()
          .guid()
          .invalid(null, '')
          .message({
            'string.guid': 'level3Ids' + constant.joiErrMsg.validGUID,
          }),
      )
      .allow(null)
      .messages({
        'any.invalid': 'level3Ids' + constant.joiErrMsg.null,
        'array.base': 'level3Ids' + constant.joiErrMsg.array,
      }),
  })
    .allow(null)
    .messages({
      'object.base': 'locations' + constant.joiErrMsg.object,
    }),
  workstreamIds: customJoi.array()
    .items(
      customJoi.string()
        .guid()
        .invalid(null, '')
        .message({
          'string.guid': 'workstreamIds' + constant.joiErrMsg.validGUID,
        }),
    )
    .allow(null)
    .messages({
      'any.invalid': 'workstreamIds' + constant.joiErrMsg.null,
      'array.base': 'workstreamIds' + constant.joiErrMsg.array,
    }),
  internalOrExternal: customJoi.valid(...Object.values(InternalExternal))
    .allow(null)
    .messages({
      'any.only': constant.joiErrMsg.dropdown + 'internalOrExternal',
    }),
  legalContact: customJoi
    .string()
    .valid('Yes', 'No')
    .allow(null)
    .messages({
      'any.only': constant.joiErrMsg.dropdown + 'legalContact',
    }),
  languageIds: customJoi.array()
    .items(
      customJoi.string()
        .guid()
        .invalid(null, '')
        .message({
          'string.guid': 'languageIds' + constant.joiErrMsg.validGUID,
        }),
    )
    .allow(null)
    .messages({
      'any.invalid': 'languageIds' + constant.joiErrMsg.null,
      'array.base': 'languageIds' + constant.joiErrMsg.array,
    }),
  contentSources: customJoi
    .string()
    .restrictedCharacter()
    .max(2000)
    .allow(null)
    .pattern(constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .messages({
      'string.base': 'contentSources' + constant.joiErrMsg.string,
      'string.empty': 'contentSources' + constant.joiErrMsg.empty,
      'string.max': 'contentSources' + constant.joiErrMsg.max2000,
      'string.pattern.base':
        'contentSources ' +
        constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
      'string.pattern.invert.base': 'contentSources' + constant.joiErrMsg.empty,
    }),
  engagementLevel: customJoi.number()
    .min(0)
    .max(100)
    .allow(null)
    .messages({
      'number.base': 'engagementLevel' + constant.joiErrMsg.number,
      'number.empty': 'engagementLevel' + constant.joiErrMsg.empty,
      'number.max': constant.joiErrMsg.maxValue + 'engagementLevel is 100',
      'number.min': constant.joiErrMsg.minValue + 'engagementLevel is 0',
    }),
};

const communicationCreateSchema = customJoi.object(communicationSchema, {
  abortEarly: true,
  allowUnknown: false,
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.OrganizationEditor,
      API_ROLES.ProgramEditor,
      API_ROLES.ProjectEditor,
    ]),
    requestValidation(communicationCreateSchema, {
      extractValidationContentFromRequest: (_context, req) => {
        return { ...req.query, ...req.body };
      },
      transformErrorMessage: (message) => {
        message = String(message);
        message = message.replace(/[\\"]/g, '');

        if (
          message.includes('is required')
        )
          throw new CustomError(message, 400, {
            success: false,
            error: message,
          });
        else
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          });
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId);
    }),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.projectId], // The program or project ids to validate
      getLevel: (ctx, req) => 'PROJECT', // "PROGRAM" or "PROJECT"
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
