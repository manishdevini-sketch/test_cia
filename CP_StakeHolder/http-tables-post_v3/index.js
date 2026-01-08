const { findAllV3 } = require('../controller/StakeholderGroupTable')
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
const Constant = require('../config/constant')
const { ERROR_MESSAGE } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const schema    =   require('./schema')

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
        const token = await getBearerToken(context)
        const params = {
            context,
            id,
            level,
            workstreamIds: validateInput(req.body.workstreamIds),
            stakeholderIds:validateInput(req.body.level04Ids),
            location1Ids:validateInput(req.body.location1Ids),
            location2Ids:validateInput(req.body.location2Ids),
            location3Ids:validateInput(req.body.location3Ids),
            bph1Ids:validateInput(req.body.businessProcessLevel1Ids),
            bph2Ids:validateInput(req.body.businessProcessLevel2Ids),
            bph3Ids:validateInput(req.body.businessProcessLevel3Ids),
            token,
            page,
            size
        }
        const response = await findAllV3(
            params
        )
        context.res.body = {
            success: true,
            data: response.length > 0 ? response : null,
        }
    } catch (error) {
        throw new InternalError(error)
    }
}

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
