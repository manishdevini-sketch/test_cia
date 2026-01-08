const {
    getStakeholdergroupsV2,
} = require('../controller/StakeholderAnalysisController')
const {
    middleware,
    InternalError,
    BadRequestError,
    routeGuard,
    API_ROLES,
    clientRecordGuard,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const sequelize = require('../config/database')
const {redis} = require('../redis')

/* 
This method takes the ClientUId as parametera and 
gives us the stakeholder details related to that Clientuid 
*/

const handler = async function (context, req) {
    try {
        const clientId = req.params.clientId
        const response = await getStakeholdergroupsV2(clientId)
        context.res.body = {
            success: true,
            data:
                response.length > 0
                    ? [{ clientId, level04: response }]
                    : null,
        }
    } catch (error) {
        throw new InternalError(error)
    }
}

const schema = joi.object().keys({
    clientId: joi.string().guid({ version: 'uuidv4' }).required(),
})

module.exports = middleware(
    [
        routeGuard([
            API_ROLES.OrganizationEditor,
            API_ROLES.OrganizationViewer,
            API_ROLES.ProgramEditor,
            API_ROLES.ProgramViewer,
            API_ROLES.ProjectEditor,
            API_ROLES.ProjectViewer,
        ]),
        requestValidation(schema, {
            extractValidationContentFromRequest: (context, req) => {
                return {
                    clientId: req.params.clientId,
                }
            },
            transformErrorMessage: (message) => {
                throw new BadRequestError()
            },
        }),
        clientRecordGuard(async (ctx, req) =>
            Promise.resolve(req.params.clientId)
        ),
    ],
    handler,
    [],
    sequelize,
    redis
)
