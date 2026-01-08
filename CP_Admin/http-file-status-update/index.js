const sequelize = require('../config/database');
const {
    middleware,
    InternalError,
    routeGuard,
    API_ROLES,
    writeGuard,
    customJoi,
    HttpStatusCodes,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const { redis } = require('../redis');
const { CustomError } = require('@cp/common/src/errors');
const { errorMsg } = require('../config/constant');
const constant = require('../config/constant')
const { updateFileProcessingDetailStatus } = require('../controller/FileDownloadController')

const handler = async (context, req) => {
    try {
        const { fileProcessingDetailId, fileStatus, selectedTopic } = req.body;

        const responseHeaders = {
            'Content-Type': 'application/json',
            ...context.res.headers,
        };

        // Execute the update
        const updateResult = await updateFileProcessingDetailStatus(fileProcessingDetailId, fileStatus, selectedTopic);
        
        context.res = {
            status: HttpStatusCodes.OK,
            headers: responseHeaders,
            body: {
                success: true,
                data: updateResult,                
            },
        };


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

const fileProcessingDetailSchema = {
    fileProcessingDetailId: customJoi.string().guid().required(),
    fileStatus: customJoi.string().valid('Completed', 'Failed', 'Seen', 'Processing', 'InProgress', 'Draft').required(),    
    selectedTopic: customJoi.string().valid(...Object.values(constant.OptionsEnum.topic))
    .required()
    .messages({
          'any.required': 'selectedTopic' + constant.joiErrMsg.requiredField,
          'string.empty': 'selectedTopic' + constant.joiErrMsg.empty,
          'any.only': constant.joiErrMsg.dropdown + 'selectedTopic',
          'any.invalid': 'selectedTopic' + constant.joiErrMsg.empty        
        }),
};

const fileProcessingDetailSchemaUpdateSchema = customJoi.object(fileProcessingDetailSchema, {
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
        ]),
        requestValidation(fileProcessingDetailSchemaUpdateSchema, {
            extractValidationContentFromRequest: (_context, req) => {
                return { ...req.body };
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
        writeGuard({
            sequelize,
            redis
        }),
    ],
    handler,
    [],
    sequelize,
    redis,
);
