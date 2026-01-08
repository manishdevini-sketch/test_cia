const {
    insertBulkDownloadHistory,
    templateExportV2
} = require('../controller/StakeholderDownloadController')
const {
    middleware,
    InternalError,
    BadRequestError,
    DataNotFound,
    InvalidParamError,
    routeGuard,
    API_ROLES,
    retrieveClientUIdFromProjectUId,
    readGuard,
    clientRecordGuard,
    IDS_LEVEL,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const Constant = require('../config/constant')
const sequelize = require('../config/database')
const { redis } = require('../redis')

const contentTypeFile = async (context, res) => {
    const { projectName } = context.req
    if (Buffer.isBuffer(context.res.body)) {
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
        const { clientId, projectId } = context.req.query
        const projectNameResult = await sequelize.query(`select Name, ProgramUId from project where projectuid='${projectId}' 
            and rowstatusuid='00100000-0000-0000-0000-000000000000'`)

        const programNameResult = await sequelize.query(`select Name from program where programuid='${projectNameResult[0][0].ProgramUId}'
            and rowstatusuid='00100000-0000-0000-0000-000000000000'`)

        const projectName = projectNameResult[0][0]?.Name
        const programName = programNameResult[0][0]?.Name
        context.req.projectName = projectName
        const id = projectId
        // const response = await templateExport(
        //     { clientId, id, userInfoUId, projectName},
        //     context
        // )
         
        const response = await templateExportV2(
            { clientId, id, userInfoUId, projectName, programName},
            context
        )

        await insertBulkDownloadHistory(context,sequelize, projectId, userInfoUId)

        context.res.body = response.fileBuffer
    } catch (error) {
        if (error.status === 404) {
            throw new DataNotFound('Id does not exist in DB')
        }
        throw new InternalError(error)
    }
}

const querySchemas = joi.object().keys({
    projectId: joi.string().guid({ version: 'uuidv4' }).required(),
    clientId: joi.string().guid({ version: 'uuidv4' }).required()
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
            return Promise.resolve(req.query.clientId)
        }),
        clientRecordGuard(async (ctx, req) => {
            return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId)
        }),
        readGuard({
            sequelize,
            redis,
            getIds: (ctx, req) => [req.query.projectId],
            getLevel: (ctx, req) =>
                req.query.level ? req.query.level : IDS_LEVEL.Project,
        }),
    ],
    handler,
    [contentTypeFile],
    sequelize,
    redis
)

// Export contentTypeFile for unit testing
module.exports.contentTypeFile = contentTypeFile
