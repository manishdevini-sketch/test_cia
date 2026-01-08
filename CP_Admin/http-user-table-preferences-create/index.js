const sequelize = require('../config/database');
const {
    middleware,
    InternalError,
    routeGuard,
    API_ROLES,
    writeGuard,
    customJoi,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const { redis } = require('../redis');
const { CustomError } = require('@cp/common/src/errors');
const { errorMsg } = require('../config/constant');
const { saveOrUpdateUserTablePreferences } = require('../controller/UserTablePreferencesController');

const handler = async (context, req) => {
    try {
        const reqBody = req.body;
        const response = await saveOrUpdateUserTablePreferences(reqBody)

        const lastElement = response[0].length - 1;
        const res = response[0][lastElement].Error
            ? JSON.parse(response[0][lastElement].Error)
            : JSON.parse(response[0][lastElement].Output_JSON);

        if (response[0][lastElement].Error) {
            throw new CustomError(res[0].message, res[0].status, {
                success: false,
                message: res[0].message,
            });
        } else {
            context.res = {
                headers: {
                    ...context.res.headers,
                    'Content-Type': 'application/json',
                },
                status: 200,
                body: {
                    success: true,
                    data: {
                        message: res[0].OutputMessage
                    },
                },
            };
        }
    } catch (error) {
        if (error.status) {
            throw new CustomError(error.message, error.status, {
                success: false,
                error: error.status == 500 ? errorMsg.MSG500 : error.message,
            });
        }
        throw new InternalError(error.message);
    }
};

const userTablePreferencesSchema = {
    userInfoUId: customJoi.string().guid().required(),
    table: customJoi.string().required(),
    level: customJoi.string().valid('PROGRAM', 'PROJECT').required(),
    columns: customJoi.object({
        activeColumns: customJoi.array().required(),
        sortBy: customJoi.string().required(),
        sortDir: customJoi.string().valid('asc', 'desc').required()
    }).required()
}

const userTablePreferencesCreateSchema = customJoi.object(userTablePreferencesSchema, {
    abortEarly: true,
    allowUnknown: false,
});

module.exports = middleware(
    [
        routeGuard([
            API_ROLES.EnterpriseAdminEditor,
            API_ROLES.OrganizationEditor,
            API_ROLES.ProgramEditor,
            API_ROLES.ProjectEditor,
            API_ROLES.EnterpriseAdminViewer,
            API_ROLES.ProgramViewer,
            API_ROLES.ProjectViewer,
            API_ROLES.OrganizationViewer,
        ]),
        requestValidation(userTablePreferencesCreateSchema, {
            extractValidationContentFromRequest: (_context, req) => {
                return { ...req.query, ...req.body };
            },
            transformErrorMessage: (message) => {
                message = String(message);
                message = message.replace(/[\\"]/g, '');
                if (message.includes('is required'))
                    throw new CustomError(message, 400, {
                        success: false,
                        error: message,
                    });
                else
                    throw new CustomError(message, 422, {
                        success: false,
                        error: message,
                    });
            },
        }),

    ],
    handler,
    [],
    sequelize,
    redis,
);
