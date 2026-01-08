const { validatePayload } = require('../middleware/StakeHolderSchema')
const {
    middleware,
    InternalError,
    CustomError,
    routeGuard,
    API_ROLES,
    writeGuard,
    clientRecordGuard,
    BadRequestError,
    retrieveClientUIdFromProjectUId,
} = require('@cp/common')
const { bulkUploadData } = require('../controller/StakeholderUploadController')
const { errorMsg, supportedMimeTypes } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const constant = require('../config/constant')
const joi = require('joi')
const { requestValidation } = require('@senacor/azure-function-middleware')

const handler = async function (context, req) {
    try {
        context.log('JavaScript HTTP trigger function processed a request.')
        const contentType = req.headers['content-type'];

        // Check if the content type is one of the supported types
        if (supportedMimeTypes.includes(contentType)) {
            const { fileName, clientId, projectId } = req.body
            const responseObj = await bulkUploadData(
                fileName,
                clientId,
                projectId,
                context
            )

            if (responseObj?.message == 'Failed') {
                throw new CustomError(responseObj?.message, 422, {
                    error: responseObj?.errorFileName,
                })
            }

            context.res = {
                headers: {
                    ...context.res.headers,
                    'Content-Type': 'application/json',
                },
                body: {
                    success: true,
                    error: null,
                },
            }
        } else {
            const errorMessage = `Invalid content type: ${contentType}. Supported MIME types are: ${supportedMimeTypes.join(', ')}`;
            throw new CustomError(errorMessage, 400, {
                error: errorMessage,
            })
        }
    } catch (error) {
        if (error.status === 400) {
            throw new CustomError(error.message, error.status, {
                success: false,
                error: error.message
            })
        }
        if (error.statusCode === 404) {
            throw new CustomError(errorMsg.FILENOTFOUND, error.statusCode, {
                success: false,
                error: errorMsg.FILENOTFOUND,
            })
        }
        if (error.status === 422) {
            throw new CustomError(error.body, error.status, {
                success: false,
                error: error.body.error,
            })
        }
        throw new InternalError(error)
    }
}

const schema = joi.object().keys({
    clientId: joi.string().guid({ version: 'uuidv4' }).required().messages({
        'any.required': 'clientId' + constant.joiErrMsg.requiredField,
        'string.guid': 'clientId' + constant.joiErrMsg.validGuid,
        'string.empty': 'clientId' + constant.joiErrMsg.empty
    }),
    projectId: joi.string().guid({ version: 'uuidv4' }).required().messages({
        'any.required': 'projectId' + constant.joiErrMsg.requiredField,
        'string.guid': 'projectId' + constant.joiErrMsg.validGuid,
        'string.empty': 'projectId' + constant.joiErrMsg.empty
    }),
    fileName: joi.string().required().messages({
        'any.required': 'fileName' + constant.joiErrMsg.requiredField,
        'string.base': 'fileName' + constant.joiErrMsg.mustBeString
    }),
})

module.exports = middleware(
    [
        routeGuard([
            API_ROLES.EnterpriseAdminEditor,
            API_ROLES.OrganizationEditor,
            API_ROLES.ProgramEditor,
            API_ROLES.ProjectEditor,
        ]),
        requestValidation(schema, {
            extractValidationContentFromRequest: (_context, req) => {
                return { ...req.body }
            },
            transformErrorMessage: (message) => {
                if (message.includes(constant.ERROR_MESSAGE.MUST_BE_VALID) ||
                    message.includes('cannot')) {
                    throw new CustomError(message, 422, {
                        sucess: false,
                        error: message
                    })
                } else {
                    throw new BadRequestError(message)
                }
            },
        }),
        validatePayload,
        clientRecordGuard(async (_ctx, req) => {
            return Promise.resolve(req.body.clientId)
        }),
        clientRecordGuard(async (_ctx, req) => {
            return retrieveClientUIdFromProjectUId(
                sequelize,
                req.body.projectId
            )
        }),
        writeGuard({
            sequelize,
            redis,
            getIds: (_ctx, req) => [req.body.projectId],
            getLevel: (_ctx, _req) => constant.Ids_Level_Project,
        }),
    ],
    handler,
    [],
    sequelize,
    redis
)
