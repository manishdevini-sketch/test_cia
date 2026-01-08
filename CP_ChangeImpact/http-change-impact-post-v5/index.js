const {
  createChangeImpactV5,
} = require('../controller/ChangeImpactsTableController')
const {
  middleware,
  InternalError,
  CustomError,
  API_ROLES,
  clientRecordGuard,
  IDS_LEVEL,
  retrieveClientUIdFromProjectUId,
  routeGuard,
  writeGuard,
  customJoi,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const moment = require('moment')

const { invalidateCITableCache } = require('../utils/invalidate-ci-table-cache')
const { hasValidDate } = require('../utils')
const constant = require('../config/constant')
const { interventionsEnum } = require('../constants/assigned-intervention')

const handler = async function (context, req) {
  try {
    const token = req.headers['authorization']
    const { ...inputjson } = req.body
    if (inputjson.startDate.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/))
      inputjson.startDate = `${inputjson.startDate}:00`
    if (
      inputjson.endDate &&
      inputjson.endDate.match(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/)
    )
      inputjson.endDate = `${inputjson.endDate}:00`
    const { projectId } = req.query
    const result = await createChangeImpactV5(
      inputjson,
      projectId,
      context.userInfoUId,
      token,
      context
    )
    context.res.body = {
      success: true,
      data: result,
    }
    invalidateCITableCache(context, projectId)
  } catch (error) {
    if (error.status !== 500) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error.message)
    }
  }
}
const messagesForField = (fieldName) => ({
  'any.only': Constant.joiErrMsg.dropdown + fieldName,
  'string.empty': fieldName + Constant.joiErrMsg.empty,
  'any.invalid': fieldName + Constant.joiErrMsg.empty,
  'string.base': fieldName + Constant.joiErrMsg.stringBase,
})
const schema = customJoi.object().keys({
  projectId: customJoi
    .string()
    .guid({ version: 'uuidv4' })
    .required()
    .messages({
      'any.required': 'projectId' + Constant.joiErrMsg.requiredField,
      'string.guid': 'projectId' + Constant.joiErrMsg.validGuid,
      'string.empty': 'projectId' + Constant.joiErrMsg.empty,
      'string.base': 'projectId' + Constant.joiErrMsg.stringBase,
    }),
  title: customJoi
    .string()
    .restrictedCharacter()
    .max(240)
    .min(1)
    .pattern(Constant.ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .invalid(null)
    .custom((value, helpers) => {
      if(!Constant.NO_PIPE_PATTERN.test(value))
      {
        return helpers.message(Constant.joiErrMsg.PipeCharacter + "Title")
      }
      return value
    })
    .messages({
      'string.pattern.invert.base': 'title' + Constant.joiErrMsg.empty,
      'string.max': 'title' + Constant.joiErrMsg.max240,
      'any.required': 'title' + Constant.joiErrMsg.requiredField,
      'string.empty': 'title' + Constant.joiErrMsg.empty,
      'any.invalid': 'title' + Constant.joiErrMsg.empty,
      'string.base': 'title' + Constant.joiErrMsg.stringBase,
      'string.pattern.base':
        'title ' + Constant.errorMsg.InvalidAlphaNumericInputMessage,
    }),
  summary: customJoi
    .string()
    .restrictedCharacter()
    .max(2000)
    .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .invalid(null)
    .messages({
      'any.required': 'summary' + Constant.joiErrMsg.requiredField,
      'string.empty': 'summary' + Constant.joiErrMsg.empty,
      'string.max': 'summary' + Constant.joiErrMsg.max2000,
      'any.invalid': 'summary' + Constant.joiErrMsg.empty,
      'string.base': 'summary' + Constant.joiErrMsg.stringBase,
      'string.pattern.base':
        'summary ' + Constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
      'string.pattern.invert.base': 'summary' + Constant.joiErrMsg.empty,
    }),
  currentState: customJoi
    .string()
    .restrictedCharacter()
    .max(2000)
    .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .invalid(null)
    .messages({
      'string.max': 'currentState' + Constant.joiErrMsg.max2000,
      'any.required': 'currentState' + Constant.joiErrMsg.requiredField,
      'string.empty': 'currentState' + Constant.joiErrMsg.empty,
      'any.invalid': 'currentState' + Constant.joiErrMsg.empty,
      'string.base': 'currentState' + Constant.joiErrMsg.stringBase,
      'string.pattern.base':
        'currentState ' +
        Constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
      'string.pattern.invert.base': 'currentState' + Constant.joiErrMsg.empty,
    }),
  futureState: customJoi
    .string()
    .restrictedCharacter()
    .max(2000)
    .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .required()
    .invalid(null)
    .messages({
      'string.max': 'futureState' + Constant.joiErrMsg.max2000,
      'any.required': 'futureState' + Constant.joiErrMsg.requiredField,
      'string.empty': 'futureState' + Constant.joiErrMsg.empty,
      'any.invalid': 'futureState' + Constant.joiErrMsg.empty,
      'string.base': 'futureState' + Constant.joiErrMsg.stringBase,
      'string.pattern.invert.base': 'futureState' + Constant.joiErrMsg.empty,
      'string.pattern.base':
        'futureState ' +
        Constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
    }),
  creator: customJoi
    .string()
    .restrictedCharacter()
    .max(255)
    .pattern(Constant.ALPHA_NUMERIC_PATTERN)
    .pattern(/^\s+$/, { invert: true })
    .min(1)
    .required()
    .invalid(null)
    .messages({
      'string.pattern.invert.base': 'creator' + Constant.joiErrMsg.empty,
      'string.max': 'creator' + Constant.joiErrMsg.max255,
      'any.required': 'creator' + Constant.joiErrMsg.requiredField,
      'string.empty': 'creator' + Constant.joiErrMsg.empty,
      'any.invalid': 'creator' + Constant.joiErrMsg.empty,
      'string.base': 'creator' + Constant.joiErrMsg.stringBase,
      'string.pattern.base':
        'creator ' + Constant.errorMsg.InvalidAlphaNumericInputMessage,
    }),
  owner: customJoi
    .array()
    .min(1)
    .max(20)
    .invalid(null, '')
    .items(
      customJoi
        .string()
        .restrictedCharacter()
        .invalid(null, '')
        .pattern(Constant.ALPHA_NUMERIC_PATTERN)
        .pattern(/^\s+$/, { invert: true })
        .max(240)
        .custom((value, helpers) => {
          if(!Constant.OnlyOnePipeAllowed.test(value))
          {
            return helpers.message(Constant.joiErrMsg.PipeCharacter + "Owner")
          }
          return value
        })
        .messages({
          'string.pattern.invert.base': 'owner' + Constant.joiErrMsg.empty,
          'string.max': 'Owner' + Constant.joiErrMsg.max240,
          'string.empty': 'owner' + Constant.joiErrMsg.empty,
          'any.invalid': 'owner' + Constant.joiErrMsg.empty,
          'string.base': 'owner' + Constant.joiErrMsg.stringBase,
          'string.pattern.base':
            'owner ' + Constant.errorMsg.InvalidAlphaNumericInputMessage,
        })
    )
    .required()
    .messages({
      'any.required': 'owner' + Constant.joiErrMsg.requiredField,
      'array.min': 'owner' + Constant.joiErrMsg.empty,
      'any.invalid': 'owner' + Constant.joiErrMsg.empty,
      'array.max': Constant.joiErrMsg.ownerObj,
    }),
  startDate: customJoi
    .string()
    .custom((value, helpers) => {
      if (hasValidDate(value) === false) {
        return helpers.error('any.invalid')
      }
      return value
    })
    .required()
    .messages({
      'any.invalid': 'Start date must be valid date',
      'any.required': 'Start Date is required',
    }),
  endDate: customJoi
    .string()
    .custom((value, helpers) => {
      if (hasValidDate(value) === false) {
        return helpers.error('any.invalid')
      }
      const date = moment(value)
      const startDateField = helpers.state.ancestors[0].startDate
      const startDate = startDateField ? moment(startDateField) : null
      if (startDate && date.isBefore(startDate)) {
        return helpers.error('any.greaterThan')
      }
      return value
    })
    .messages({
      'any.invalid': 'End Date must be valid date',
      'any.greaterThan': 'End Date must be greater than to start date',
    })
    .optional(),
  degreeOfImpactPeople: customJoi
    .string()
    .restrictedCharacter()
    .allow(null, '')
    .valid(
      Constant.Imapct_Category_NoImpact,
      Constant.Imapct_Category_VeryLow,
      Constant.Imapct_Category_Low,
      Constant.Imapct_Category_Medium,
      Constant.Imapct_Category_High,
      Constant.Imapct_Category_VeryHigh
    )
    .messages({
      'any.only': Constant.joiErrMsg.dropdown + 'degreeOfImpactPeople',
      'any.required': 'degreeOfImpactPeople' + Constant.joiErrMsg.requiredField,
      'string.empty': 'degreeOfImpactPeople' + Constant.joiErrMsg.empty,
      'any.invalid': 'degreeOfImpactPeople' + Constant.joiErrMsg.empty,
      'string.base': 'degreeOfImpactPeople' + Constant.joiErrMsg.stringBase,
    }),
  degreeOfImpactTechnology: customJoi
    .string()
    .restrictedCharacter()
    .allow(null, '')
    .valid(
      Constant.Imapct_Category_NoImpact,
      Constant.Imapct_Category_VeryLow,
      Constant.Imapct_Category_Low,
      Constant.Imapct_Category_Medium,
      Constant.Imapct_Category_High,
      Constant.Imapct_Category_VeryHigh
    )
    .messages({
      'any.only': Constant.joiErrMsg.dropdown + 'degreeOfImpactTechnology',
      'any.required':
        'degreeOfImpactTechnology' + Constant.joiErrMsg.requiredField,
      'string.empty': 'degreeOfImpactTechnology' + Constant.joiErrMsg.empty,
      'any.invalid': 'degreeOfImpactTechnology' + Constant.joiErrMsg.empty,
      'string.base': 'degreeOfImpactTechnology' + Constant.joiErrMsg.stringBase,
    }),
  degreeOfImpactProcess: customJoi
    .string()
    .restrictedCharacter()
    .allow(null, '')
    .valid(
      Constant.Imapct_Category_NoImpact,
      Constant.Imapct_Category_VeryLow,
      Constant.Imapct_Category_Low,
      Constant.Imapct_Category_Medium,
      Constant.Imapct_Category_High,
      Constant.Imapct_Category_VeryHigh
    )
    .messages({
      'any.only': Constant.joiErrMsg.dropdown + 'degreeOfImpactProcess',
      'any.required':
        'degreeOfImpactProcess' + Constant.joiErrMsg.requiredField,
      'string.empty': 'degreeOfImpactProcess' + Constant.joiErrMsg.empty,
      'any.invalid': 'degreeOfImpactProcess' + Constant.joiErrMsg.empty,
      'string.base': 'degreeOfImpactProcess' + Constant.joiErrMsg.stringBase,
    }),
  riskLevel: customJoi
    .string()
    .restrictedCharacter()
    .valid(
      Constant.Imapct_Category_Low,
      Constant.Imapct_Category_Medium,
      Constant.Imapct_Category_High,
      Constant.Perception_Of_Change_TBD
    )
    .required()
    .invalid(null)
    .messages({
      'any.only': Constant.joiErrMsg.dropdown + 'riskLevel',
      'any.required': 'riskLevel' + Constant.joiErrMsg.requiredField,
      'string.empty': 'riskLevel' + Constant.joiErrMsg.empty,
      'any.invalid': 'riskLevel' + Constant.joiErrMsg.empty,
      'string.base': 'riskLevel' + Constant.joiErrMsg.stringBase,
    }),
  riskLikelihood: customJoi
    .string()
    .restrictedCharacter()
    .valid(
      Constant.Imapct_Category_Low,
      Constant.Imapct_Category_Medium,
      Constant.Imapct_Category_High,
      Constant.Imapct_Category_VeryHigh,
      Constant.Perception_Of_Change_TBD
    )
    .required()
    .invalid(null)
    .messages({
      'any.only': Constant.joiErrMsg.dropdown + 'riskLikelihood',
      'any.required': 'riskLikelihood' + Constant.joiErrMsg.requiredField,
      'string.empty': 'riskLikelihood' + Constant.joiErrMsg.empty,
      'any.invalid': 'riskLikelihood' + Constant.joiErrMsg.empty,
      'string.base': 'riskLikelihood' + Constant.joiErrMsg.stringBase,
    }),
  level04: customJoi
    .array()
    .min(1)
    .items(
      customJoi.object({
        id: customJoi
          .string()
          .guid({ version: 'uuidv4' })
          .required()
          .invalid(null)
          .messages({
            'any.required': 'level04Id' + Constant.joiErrMsg.requiredField,
            'string.guid': 'level04Id' + Constant.joiErrMsg.validGuid,
            'string.empty': 'level04Id' + Constant.joiErrMsg.empty,
            'any.invalid': 'level04Id' + Constant.joiErrMsg.empty,
          }),
        perceptionOfChange: customJoi
          .string()
          .restrictedCharacter()
          .valid(
            Constant.Perception_Of_Change_Neutral,
            Constant.Perception_Of_Change_Positive,
            Constant.Perception_Of_Change_Negative,
            Constant.Perception_Of_Change_TBD
          )
          .required()
          .invalid(null)
          .messages({
            'any.only': Constant.joiErrMsg.dropdown + 'perceptionOfChange',
            'any.required':
              'perceptionOfChange' + Constant.joiErrMsg.requiredField,
            'string.empty': 'perceptionOfChange' + Constant.joiErrMsg.empty,
            'any.invalid': 'perceptionOfChange' + Constant.joiErrMsg.empty,
          }),
      })
    )
    .required()
    .invalid(null)
    .messages({
      'array.min': 'level04' + Constant.joiErrMsg.empty,
      'any.required': 'level04' + Constant.joiErrMsg.requiredField,
      'string.empty': 'level04' + Constant.joiErrMsg.empty,
      'any.invalid': 'level04' + Constant.joiErrMsg.empty,
    }),
  shgallkeys: customJoi.array().items(
      customJoi.object({
        shg: customJoi.string().guid({ version: ['uuidv4'] }).required(),
        location: customJoi.array()
          .items(
            customJoi.string()
              .pattern(
                /^([0-9A-Fa-f-]{36}\|){2}[0-9A-Fa-f-]{36}$/
              )
          )
          .min(1)
          .required(),
      })
  ).required(),
  businessProcessLevel1Ids: customJoi.when('businessProcessLevel2Ids', {
    is: customJoi.exist(),
    then: customJoi
      .array()
      .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
      .min(1)
      .required()
      .messages({
        'any.required':
          'businessProcessLevel1Ids' + Constant.joiErrMsg.requiredField,
        'string.guid':
          'businessProcessLevel1Ids' + Constant.joiErrMsg.validGuid,
        'array.min': 'businessProcessLevel1Ids' + Constant.joiErrMsg.empty,
        'any.invalid': 'businessProcessLevel1Ids' + Constant.joiErrMsg.empty,
      }),
  }),
  businessProcessLevel2Ids: customJoi.when('businessProcessLevel3Ids', {
    is: customJoi.exist(),
    then: customJoi
      .array()
      .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
      .min(1)
      .required()
      .messages({
        'any.required':
          'businessProcessLevel2Ids' + Constant.joiErrMsg.requiredField,
        'string.guid':
          'businessProcessLevel2Ids' + Constant.joiErrMsg.validGuid,
        'array.min': 'businessProcessLevel2Ids' + Constant.joiErrMsg.empty,
        'any.invalid': 'businessProcessLevel2Ids' + Constant.joiErrMsg.empty,
      }),
  }),
  businessProcessLevel3Ids: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
    .min(1)
    .messages({
      'string.guid': 'businessProcessLevel3Ids' + Constant.joiErrMsg.validGuid,
      'any.invalid': 'businessProcessLevel3Ids' + Constant.joiErrMsg.empty,
    }),
  workstreamIds: customJoi
    .array()
    .items(customJoi.string().guid({ version: 'uuidv4' }).invalid(null, ''))
    .optional()
    .messages({
      'string.guid': 'workstreamIds' + Constant.joiErrMsg.validGuid,
      'any.invalid': 'workstreamIds' + Constant.joiErrMsg.empty,
    }),
  projectDependencyIds: customJoi
    .string()
    .custom((value, helpers) => {
      const values = value
        .split(';')
        .map((val) => val.trim())
        .filter((val) => val !== '')
      for (const val of values) {
        const { error } = customJoi
          .string()
          .guid({ version: 'uuidv4' })
          .validate(val)
        if (error) {
          return helpers.message('projectDependencyIds must be a valid guid')
        }
      }

      return value
    })
    .invalid('', null)
    .optional()
    .messages({
      'any.invalid': 'projectDependencyIds' + Constant.joiErrMsg.empty,
    }),
  notes: customJoi
    .object({
      notes: customJoi
        .string()
        .restrictedCharacter()
        .max(4000)
        .allow('', null)
        .pattern(Constant.MULTILINE_ALPHA_NUMERIC_PATTERN)
        .pattern(/^\s+$/, { invert: true }),
    })
    .allow('', null)
    .optional()
    .messages({
      'string.pattern.base':
        'notes ' + Constant.errorMsg.InvalidSpacesAlphaNumericInputMessage,
      'string.max': Constant.joiErrMsg.maxNotes,
      'string.pattern.invert.base': 'notes' + Constant.joiErrMsg.empty,
    }),
//subcategories
  people: customJoi.object({
    employeeExperience: customJoi
      .string()
      .restrictedCharacter()
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('employeeExperience')),
    leadership: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('leadership')),
    cultureAndBehavior: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('cultureAndBehavior')),
    learningOrSkilling: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('learningOrSkilling')),
    IDE: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('IDE')),
  }),
  process: customJoi.object({
    processAndProcedures: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('processAndProcedures')),
    rolesAndResponsibilities: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('rolesAndResponsibilities')),
    waysOfWorking: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('waysOfWorking')),
    sustainability: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('sustainability')),
    governance: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('governance')),
    orgDesign: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow('', null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('orgDesign')),
    opModel: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow(null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('opModel')),
  }),
  technology: customJoi.object({
    dataAndAnalytics: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow(null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('dataAndAnalytics')),
    insightsAndReporting: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow(null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('insightsAndReporting')),
    security: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow(null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('security')),
    systemsAndPlatforms: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow(null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('systemsAndPlatforms')),
    toolsAndTemplates: customJoi
      .string()
      .restrictedCharacter()
      .optional()
      .allow(null)
      .valid(
        Constant.Imapct_Category_NoImpact,
        Constant.Imapct_Category_VeryLow,
        Constant.Imapct_Category_Low,
        Constant.Imapct_Category_Medium,
        Constant.Imapct_Category_High,
        Constant.Imapct_Category_VeryHigh
      )
      .messages(messagesForField('toolsAndTemplates')),
  }),   
  interventions:customJoi
  .array()
  .items(customJoi.valid(...Object.values(interventionsEnum)))
  .min(1)
  .required()
  .invalid(null)
  .messages({
    'array.min': 'intervention' + constant.joiErrMsg.empty,
    'any.invalid': 'intervention' + constant.joiErrMsg.null,
    'any.only': constant.joiErrMsg.dropdown + 'intervention',
    'any.required': 'intervention' + constant.joiErrMsg.requiredField,
    'array.base': 'intervention' + constant.joiErrMsg.array,
  }), 
  changeImpactStatus: customJoi.string().valid('Draft', 'Ready for review', 'Pending approval', 'Approved', 'Descoped').required(),
  changeImpactState: customJoi.string().valid('End state', 'Interim state').allow(null,'').optional(),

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
      extractValidationContentFromRequest: (context, req) => {
        return { ...req.query, ...req.body }
      },
      transformErrorMessage: (message) => {
        message = String(message)
        message = message.replace(/[\\"]/g, '')
        if (
          message.includes('must be') ||
          message.includes('not allowed') ||
          message.includes('required pattern') ||
          message.includes('characters') ||
          message.includes(Constant.errorMsg.InvalidAlphaNumericInputMessage) ||
          message.includes('null') ||
          message.includes('maximum') ||
          message.includes('security risk') ||
          message.includes('dropdown')
        )
          throw new CustomError(message, 422, {
            success: false,
            error: message,
          })
        else
          throw new CustomError(message, 400, {
            success: false,
            error: message,
          })
      },
    }),
    clientRecordGuard(async (ctx, req) =>
      retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
    ),
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.projectId],
      getLevel: () => IDS_LEVEL.Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)