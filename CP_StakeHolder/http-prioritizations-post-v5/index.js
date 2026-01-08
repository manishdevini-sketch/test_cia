const constant = require('../config/constant')
const {
    getStakeholderPrioritizationV5,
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
    customJoi
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { clientRecordGuard } = require('@cp/common/src/middleware')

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
            return prepareArray(req)
        }

        const prepareArray = (array) => {
            return Array.isArray(array) && array.length > 0 ? array.join(',') : array
        }
        const { id, level } = req.body
        const workstreams = validateInput(req.body.workstreamIds)
        const stakeholders = validateInput(req.body.level04Ids)
        const orgUIds = validateInput(req.body.level01Ids)
        const baUIds = validateInput(req.body.level02Ids)
        const sbaUIds = validateInput(req.body.level03Ids)
        const location1 = validateInput(req.body.location1Ids)
        const location2 = validateInput(req.body.location2Ids)
        const location3 = validateInput(req.body.location3Ids)
        const bph1 = validateInput(req.body.businessProcessLevel1Ids)
        const bph2 = validateInput(req.body.businessProcessLevel2Ids)
        const bph3 = validateInput(req.body.businessProcessLevel3Ids)

        const filterObj = {
            workstreams,
            stakeholders,
            orgUIds,
            baUIds,
            sbaUIds,
            location1,
            location2 ,
            location3,
            bph1,
            bph2,
            bph3
        }

        const result = await getStakeholderPrioritizationV5({
            context,
            level,
            id,
            hasFilter :'Y',
            filterObj
        })

        context.res.body = {
            success: true,
            data: result === constant.No_Records ? null : result,
        }
    } catch (error) {
        throw new InternalError(error)
    }
}

const schema = customJoi.object().keys({
    id: customJoi.string().guid({ version: 'uuidv4' }).required(),
    workstreamIds: customJoi
        .array()
        .items(customJoi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level04Ids: customJoi
        .array()
        .items(customJoi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level03Ids: customJoi
        .array()
        .items(customJoi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level02Ids: customJoi
        .array()
        .items(customJoi.string().guid({ version: 'uuidv4' }))
        .optional(),
    level01Ids: customJoi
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
    level: customJoi
        .string().restrictedCharacter()
        .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
        .required(),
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
            API_ROLES.Developer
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
            return req.body.level === Constant.Ids_Level_Program
                ? retrieveClientUIdFromProgramUId(sequelize, req.body.id)
                : retrieveClientUIdFromProjectUId(sequelize, req.body.id)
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
