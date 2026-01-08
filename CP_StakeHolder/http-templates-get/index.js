const {
    getStakeholderDownloadData,
    templateExport,
    insertBulkDownloadHistory,
} = require('../controller/StakeholderDownloadController')
const {
    middleware,
    InternalError,
    BadRequestError,
    DataNotFound,
    InvalidParamError,
    routeGuard,
    API_ROLES,
    retrieveClientUIdFromProgramUId,
    retrieveClientUIdFromProjectUId,
    readGuard,
    clientRecordGuard,
    IDS_LEVEL,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const { levels } = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const contentTypeFile = (context, res) => {
    const { queryType, projectName } = context.req.query

    if (queryType === Constant.TEMPLATE_QUERY_TYPE.EXCEL) {
        const templateName = Constant.TemplateNameDownload.split('.')[0]
        const fileName = `${templateName}_${projectName}.xlsm`

        context.res.headers = {
            'Content-Type': 'application/vnd.ms-excel',
            'Content-Disposition': `attachment; filename=${fileName}`,
        }
    }
}

const handler = async function (context, req) {
    context.log.info('Getting Stakeholder download data')
    const { userInfoUId } = context

    try {
        const { queryType, id, projectName } = context.req.query
        if (queryType === Constant.TEMPLATE_QUERY_TYPE.EXCEL) {
            const { clientId } = context.req.query
            const response = await templateExport(
                { clientId, id, userInfoUId, projectName },
                context
            )
           await insertBulkDownloadHistory(context,sequelize, id, userInfoUId)
            context.res.body = response.fileBuffer
        } else {
            const { level } = context.req.query
            const response = await getStakeholderDownloadData(
                id,
                level,
                userInfoUId,
                context
            )
            context.res.body = {
                success: true,
                data: response,
            }
        }
    } catch (error) {
        if (error.status === 404) {
            throw new DataNotFound('Id does not exist in DB')
        }
        throw new InternalError(error)
    }
}

const querySchemas = joi.object().keys({
    id: joi.string().guid({ version: 'uuidv4' }).required(),
    level: joi
        .string()
        .valid(...Object.values(levels))
        .required()
        .when('queryType', {
            is: joi.equal(Constant.TEMPLATE_QUERY_TYPE.EXCEL),
            then: joi.optional(),
        })
        .default(levels.PROJECT),
    queryType: joi
        .string()
        .optional()
        .valid(...Object.values(Constant.TEMPLATE_QUERY_TYPE))
        .default(Constant.TEMPLATE_QUERY_TYPE.RAW),
    clientId: joi
        .string()
        .guid({ version: 'uuidv4' })
        .when('queryType', {
            is: joi.equal(Constant.TEMPLATE_QUERY_TYPE.EXCEL),
            then: joi.required(),
            otherwise: joi.forbidden()
        }),
    projectName: joi
        .string()
        .optional()
        .when('queryType', {
            is: joi.equal(Constant.TEMPLATE_QUERY_TYPE.EXCEL),
            then: joi.required(),
            otherwise: joi.forbidden()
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
        requestValidation(querySchemas, {
            extractValidationContentFromRequest: (context, req) => {
                return req.query
            },
            transformErrorMessage: (message) => {
                if (
                    typeof message === 'string' &&
                    (message.includes(Constant.ERROR_MESSAGE.NOT_ALLOWED) ||
                        message.includes(Constant.ERROR_MESSAGE.IS_REQUIRED))
                ) {
                    throw new BadRequestError(message)
                } else {
                    throw new InvalidParamError(message)
                }
            },
        }),
        clientRecordGuard(async (ctx, req) => {
            return req.query.level === IDS_LEVEL.Program
                ? retrieveClientUIdFromProgramUId(sequelize, req.query.id)
                : retrieveClientUIdFromProjectUId(sequelize, req.query.id)
        }),
        readGuard({
            sequelize,
            redis,
            getIds: (ctx, req) => [req.query.id],
            getLevel: (ctx, req) =>
                req.query.level ? req.query.level : IDS_LEVEL.Project,
        }),
    ],
    handler,
    [contentTypeFile],
    sequelize,
    redis
)
