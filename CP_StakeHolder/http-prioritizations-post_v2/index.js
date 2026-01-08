const constant = require('../config/constant')
const { getProjectIds } = require('../controller/CommonUtilsController')
const {
    getStakeholderPrioritizationV2,
} = require('../controller/StakeholderAnalysisController')
const {
    middleware,
    InternalError,
    BadRequestError,
    InvalidParamError,
    routeGuard,
    readGuard,
    API_ROLES,
    retrieveClientUIdFromProgramUId,
    retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { clientRecordGuard } = require('@cp/common/src/middleware')
const { ForbiddenError } = require('@cp/common/src/errors')

const handler = async function (context, req) {
    try {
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
        const { id, level } = req.body
        const workstreams = validateInput(req.body.workstreamIds)
        const stakeholders = validateInput(req.body.level04Ids)
        const location1 = validateInput(req.body.location1Ids)
        const location2 = validateInput(req.body.location2Ids)
        const location3 = validateInput(req.body.location3Ids)
        const bph1 = validateInput(req.body.businessProcessLevel1Ids)
        const bph2 = validateInput(req.body.businessProcessLevel2Ids)
        const bph3 = validateInput(req.body.businessProcessLevel3Ids)

        const projectIds = await getProjectIds(context, id, level)
        const result = await getStakeholderPrioritizationV2({
            context,
            projectIds,
            workstreams,
            stakeholders,
            location1,
            location2,
            location3,
            bph1,
            bph2,
            bph3,
            level
        })

        context.res.body = {
            success: true,
            data: result === constant.No_Records ? null : result,
        }
    } catch (error) {
        context.log(error)
        if (error instanceof ForbiddenError){
            throw new ForbiddenError(error.message)
        } else {
        throw new InternalError(error)
        }
    }
}

const schema = joi.object().keys({
    id: joi.string().guid({ version: 'uuidv4' }).required(),
    workstreamIds: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level04Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location1Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location2Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    location3Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level: joi
        .string()
        .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
        .required(),
    businessProcessLevel1Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    businessProcessLevel2Ids: joi
        .array()
        .items(joi.string().guid({ version: 'uuidv4' }))
        .optional(),
    businessProcessLevel3Ids: joi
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
                return req.body
            },
            transformErrorMessage: (message) => {
                if (message.includes(Constant.ERROR_MESSAGE.MUST_BE_VALID)) {
                    throw new InvalidParamError(message)
                } else {
                    throw new BadRequestError(message)
                }
            },
        }),
        clientRecordGuard(async (ctx, req) => {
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
