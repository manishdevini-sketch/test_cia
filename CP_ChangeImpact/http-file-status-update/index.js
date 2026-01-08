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
const { updateFileProcessingDetailStatus } = require('../controller/ChangeImpactFileUploadController');
const mssqlDB = require('../config/mssqldatabase'); // Import mssqlDB
const sql = require('mssql');

const handler = async (context, req) => {
    try {
        const { fileProcessingDetailId, fileStatus, selectedTopic } = req.body;

        const responseHeaders = {
            'Content-Type': 'application/json',
            ...context.res.headers,
        };

        // Execute the update
        const updateResult = await updateFileProcessingDetailStatus(fileProcessingDetailId, fileStatus, selectedTopic);

        console.log("-------------------updateResult check-------------------", updateResult);

        // If the update query failed, return an error
        if (!updateResult.success) {
            context.res = {
                status: 500,
                headers: responseHeaders,
                body: {
                    success: false,
                    data: {
                        message: "Failed to update file status",
                        error: updateResult.error
                    },
                },
            };
            return;
        }

        // Verification query to confirm the update
        let verificationQuery = '';
        if (selectedTopic === 'CHANGEIMPACT') {
            verificationQuery = `SELECT Status FROM CIFileProcessingDetail WHERE FileProcessingDetailUId = @fileProcessingDetailId`;
        } else if (selectedTopic === 'STAKEHOLDER' || selectedTopic === 'COMMUNICATION') {
            verificationQuery = `SELECT Status FROM FileProcessingDetail WHERE FileProcessingDetailUId = @fileProcessingDetailId`;
        } else {
            throw new Error('Invalid topic provided');
        }

        const parameters = [
            { name: 'fileProcessingDetailId', value: fileProcessingDetailId, type: sql.UniqueIdentifier }
        ];

        const verificationResult = await mssqlDB.executeQuery(verificationQuery, parameters);

        let message = "Failed";
        let success = false;

        if (verificationResult && verificationResult.length > 0 && verificationResult[0].Status === fileStatus) {
            message = "Success";
            success = true;
        }

        // Return the response
        context.res = {
            status: 200,
            headers: responseHeaders,
            body: {
                success,
                data: {
                    message,
                },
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
    selectedTopic: customJoi.string().valid('CHANGEIMPACT', 'STAKEHOLDER', 'COMMUNICATION').required(),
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
