const { findAllV2 } = require('../controller/StakeholderGroupTable')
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
    customJoi
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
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
        const workstreamIds = validateInput(req.body.workstreamIds)
        const stakeholderIds = validateInput(req.body.level04Ids)
        const location1Ids = validateInput(req.body.location1Ids)
        const location2Ids = validateInput(req.body.location2Ids)
        const location3Ids = validateInput(req.body.location3Ids)
        const bph1Ids = validateInput(req.body.businessProcessLevel1Ids)
        const bph2Ids = validateInput(req.body.businessProcessLevel2Ids)
        const bph3Ids = validateInput(req.body.businessProcessLevel3Ids)
        const token = await getBearerToken(context)
        const response = await findAllV2(
            context,
            id,
            level,
            workstreamIds,
            stakeholderIds,
            location1Ids,
            location2Ids,
            location3Ids,
            bph1Ids,
            bph2Ids,
            bph3Ids,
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

const schema = customJoi.object().keys({
    id: customJoi.string().guid({ version: 'uuidv4' }).required(),
    level: customJoi
        .string().restrictedCharacter()
        .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
        .required(),
    page: customJoi.number().integer().default(1).optional().disallow(0),
    size: customJoi.number().integer().default(15).optional().disallow(0).max(999),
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
