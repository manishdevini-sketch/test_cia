const {
    getStakeholdergroups,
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
        const clientUId = req.params.clientUId
        const response = await getStakeholdergroups(clientUId)
        context.res.body = {
            success: true,
            data:
                response.length > 0
                    ? [{ clientUuid: clientUId, stakeholderGroups: response }]
                    : null,
        }
    } catch (error) {
        throw new InternalError(error)
    }
}

const schema = joi.object().keys({
    clientUId: joi.string().guid({ version: 'uuidv4' }).required(),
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
                    clientUId: req.params.clientUId,
                }
            },
            transformErrorMessage: (message) => {
                throw new BadRequestError()
            },
        }),
        clientRecordGuard(async (ctx, req) =>
            Promise.resolve(req.params.clientUId)
        ),
    ],
    handler,
    [],
    sequelize,
    redis
)
