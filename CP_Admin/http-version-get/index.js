const { getVersion } = require('../controller/VersionController')
const {
    middleware,
    InternalError,
    routeGuard,
    API_ROLES,
    CustomError
} = require('@cp/common')
const sequelize = require('../config/database')


const handler = async function (context, req) {
    try {
        const response = await getVersion(context)
        context.res = {
            headers: {
                ...context.res.headers,
                'Content-Type': 'application/json',
            },
            body: { success: true, data: response },
        }
    } catch (error) {
        if (error.status)
            throw new CustomError(error.message, error.status, {
                success: false,
                error: error.message,
            })
        throw new InternalError(error.message)
    }
}

module.exports = middleware(
    [
        routeGuard([
            API_ROLES.Developer,
            API_ROLES.EnterpriseAdminEditor,
            API_ROLES.EnterpriseAdminViewer,
            API_ROLES.OrganizationEditor,
            API_ROLES.OrganizationViewer,
            API_ROLES.ProgramEditor,
            API_ROLES.ProgramViewer,
            API_ROLES.ProjectEditor,
            API_ROLES.ProjectViewer
        ])
    ],
    handler,
    [],
    sequelize
)
