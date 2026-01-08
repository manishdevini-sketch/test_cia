const {
  deleteCITableRecord,
} = require('../controller/ChangeImpactsTableController')
const {
  middleware,
  InternalError,
  BadRequestError,
  InvalidParamError,
  API_ROLES,
  routeGuard,
  DataNotFound,
  clientRecordGuard,
  writeGuard,
  IDS_LEVEL,
  ForbiddenError,
} = require('@cp/common')
const { requestValidation } = require('@senacor/azure-function-middleware')
const joi = require('joi')
const sequelize = require('../config/database')
const { redis } = require('../redis')
const { asyncAwaitHandler } = require('../utils/async-await-handler')
const { invalidateCITableCache } = require('../utils/invalidate-ci-table-cache')
const { ProgramModel } = require('../models/Program.model')
const { ProjectModel } = require('../models/Project.model')
const { ChangeImpactModel } = require('../models/change-impact.model')
const { RowStatusId } = require('../config/constant')
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')

const handler = async function (context, req) {
  context.log.info(
    'Deleting change impacts of selectedHTTP trigger function processed a request.'
  )
  const changeImpactIds = req.body.changeImpactId

  const { error, response: ciRecords } = await asyncAwaitHandler(
    ChangeImpactModel.findAll({
      where: {
        changeImpactUId: changeImpactIds,
        RowStatusUId: RowStatusId,
      },
      attributes: ['projectUId'],
    })
  )

  const projectIds = ciRecords.map((ciRecord) => ciRecord.projectUId)
  if (error || !ciRecords || ciRecords.length === 0) {
    throw new DataNotFound('Change Impact record not found')
  }

  try {
    const response = await deleteCITableRecord(
      changeImpactIds,
      context.userInfoUId
    )
    if (response == null) {
      context.res.body = {
        success: false,
        data: response,
      }
    } else {
      context.res.body = {
        success: true,
        data: response,
      }
    }
    projectIds.forEach((projectId) => {
      invalidateCITableCache(context, projectId)
      invalidateSHTableCache(context.clientUId, projectId)
    })
  } catch (error) {
    if (error.message.includes('undefined')) {
      throw new BadRequestError(error.message)
    }
    throw new InternalError(error.message)
  }
}

const querySchemas = joi.object().keys({
  changeImpactId: joi
    .array()
    .items(joi.string().guid({ version: 'uuidv4' }))
    .required(),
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
        return req.body
      },
      transformErrorMessage: (message) => {
        if (message.includes('must be')) {
          throw new InvalidParamError(message)
        } else {
          throw new BadRequestError(message)
        }
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      const changeImpactIds = req.body.changeImpactId
      const { error, response: ciRecords } = await asyncAwaitHandler(
        ChangeImpactModel.findAll({
          where: {
            changeImpactUId: changeImpactIds,
            RowStatusUId: RowStatusId,
          },
          include: {
            model: ProjectModel,
            as: 'project',
            required: true,
            include: {
              model: ProgramModel,
              as: 'program',
              required: true,
            },
          },
        })
      )

      if (error) {
        throw new ForbiddenError(
          'Could not find associated programs for CI records with error: ' +
            JSON.stringify(error)
        )
      }

      if (ciRecords?.length != changeImpactIds.length) {
        throw new ForbiddenError()
      }

      const clientIds = ciRecords.map(
        (ciRecord) => ciRecord.project.program.clientUId
      )

      if (clientIds.length === 0) {
        throw new ForbiddenError('CI records are not associated with a client.')
      }

      const uniqueClientIds = [...new Set(clientIds)]
      if (uniqueClientIds.length > 1) {
        throw new ForbiddenError(
          'CI records are associated with different clients.'
        )
      }

      return uniqueClientIds[0]
    }),
    // TODO: Adjust the write and read guards to handle async functions in the getIds argument: https://dev.azure.com/Ava-myRnD/240686_ChangePlatform/_workitems/edit/16581
    // get project IDs for use in write guard middleware
    // this is necessary to put first because the write guard middleware does not support async calls
    async (ctx, req) => {
      const changeImpactIds = req.body.changeImpactId
      const { error, response: ciRecords } = await asyncAwaitHandler(
        ChangeImpactModel.findAll({
          where: {
            changeImpactUId: changeImpactIds,
            RowStatusUId: RowStatusId,
          },
          attributes: ['projectUId'],
        })
      )

      if (error) {
        throw new InternalError('Error when querying for project links.', error)
      }
      ctx.__writeGuard__associatedProjectUIds = ciRecords.map(
        (ciRecord) => ciRecord.projectUId
      )
    },
    writeGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => {
        return ctx.__writeGuard__associatedProjectUIds
      },
      getLevel: () => IDS_LEVEL.Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis
)
