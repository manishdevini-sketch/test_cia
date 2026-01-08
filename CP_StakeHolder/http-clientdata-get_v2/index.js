const {
    getClientdetailsV2,
} = require('../controller/StakeholderAnalysisController')
const {
    middleware,
    InternalError,
    routeGuard,
    API_ROLES,
} = require('@cp/common')
const sequelize = require('../config/database')
const {redis} = require('../redis')

/* 
This method gives the client details which are active from client table
*/
const handler = async function (context, req) {
    try {
        const response = await getClientdetailsV2()
        context.res.body = {
            success: true,
            data: response[0].clients.length > 0 ? response : null,
        }
    } catch (error) {
        throw new InternalError(error)
    }
}

module.exports = middleware(
    [routeGuard([API_ROLES.EnterpriseAdminEditor, API_ROLES.OrganizationEditor])],
    handler,
    [],
    sequelize,
    redis
)
