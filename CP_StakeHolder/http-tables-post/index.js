const { findAll } = require('../controller/StakeholderGroupTable')
const { getBearerToken } = require('../controller/CommonUtilsController')
const {
    middleware,
    InternalError,
    BadRequestError,
    InvalidParamError,
    routeGuard,
    readGuard,
    API_ROLES,
    clientRecordGuard,
    retrieveClientUIdFromProgramUId,
    retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const { ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const validateInput = (req) => {
    if (
        req === undefined ||
        req === null ||
        req === '' ||
        (Array.isArray(req) && req.length === 0)
    ) {
        return ''
    }
    return req
}

const handler = async function (context, req) {
    try {
        const { id, level, page, size } = req.body
        const workstreams = validateInput(req.body.workstreams)
        const stakeholders = validateInput(req.body.stakeholders)
        const location1 = validateInput(req.body.location1)
        const location2 = validateInput(req.body.location2)
        const location3 = validateInput(req.body.location3)
        const bph1 = validateInput(req.body.bph1)
        const bph2 = validateInput(req.body.bph2)
        const bph3 = validateInput(req.body.bph3)
        const token = await getBearerToken(context)
        const response = await findAll(
            context,
            id,
            level,
            workstreams,
            stakeholders,
            location1,
            location2,
            location3,
            bph1,
            bph2,
            bph3,
            token,
            page,
            size
        )
        context.res.body = {
            success: true,
            data: response.length > 0 ? response : null,
        }
    } catch (error) {
        throw new InternalError(error)
    }
}

const schema = joi.object().keys({
    id: joi.string().guid({ version: 'uuidv4' }).required(),
    level: joi
        .string()
        .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
        .required(),
    page: joi.number().integer().default(1).optional().disallow(0),
    size: joi.number().integer().default(15).optional().disallow(0).max(999),
    workstreams: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    stakeholders: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location1: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location2: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location3: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    bph1: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    bph2: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    bph3: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
})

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
                return { ...req.body }
            },

            transformErrorMessage: (message) => {
                if (
                    message.includes(ERROR_MESSAGE.MUST_BE_VALID) ||
                    message.includes(ERROR_MESSAGE.INVALID)
                ) {
                    throw new InvalidParamError(message)
                } else {
                    throw new BadRequestError(message)
                }
            },
        }),
        clientRecordGuard(async (_ctx, req) => {
            const { id, level } = req.body
            switch (level) {
                case Constant.Ids_Level_Program:
                    return retrieveClientUIdFromProgramUId(sequelize, id)
                case Constant.Ids_Level_Project:
                    return retrieveClientUIdFromProjectUId(sequelize, id)
                default:
                    return undefined
            }
        }),
        readGuard({
            sequelize,
            redis,
            getIds: (ctx, req) => [req.body.id],
            getLevel: (ctx, req) => req.body.level,
        }),
    ],
    handler,
    [],
    sequelize,
    redis
)
