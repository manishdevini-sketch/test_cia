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
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { clientRecordGuard } = require('@cp/common/src/middleware')

const handler = async function (context, req) {
    try {
        const { id, level } = req.body
        const filterObj = {
            workstreams : '',
            stakeholders : '',
            location1 : '',
            location2 : '',
            location3 : '',
            bph1 : '',
            bph2 : '',
            bph3 : '',
            orgUIds: '',
            baUIds: '',
            sbaUIds: '',
        }
     
        const result = await getStakeholderPrioritizationV5({
            context,
            level,
            id,
            hasFilter :'N',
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

const schema = joi.object().keys({
    id: joi.string().guid({ version: 'uuidv4' }).required(),
    level: joi
        .string()
        .valid(Constant.Ids_Level_Program, Constant.Ids_Level_Project)
        .required()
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
