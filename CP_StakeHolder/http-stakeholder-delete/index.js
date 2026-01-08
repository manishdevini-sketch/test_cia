const {
    API_ROLES,
    clientRecordGuard,
    InternalError,
    CustomError,
    middleware,
    retrieveClientUIdFromProjectUId,
    routeGuard,
    writeGuard,
  } = require('@cp/common');
const { deleteStakeholder, deleteStakeholderValidation, deleteStakeholderReassign } = require('../services/stakeholder.service');
const { requestValidation } = require('@senacor/azure-function-middleware');
const { invalidateSHTableCache } = require('../utils/invalidate-sh-table-cache')
const Constant = require('../config/constant');
const { redis } = require('../redis');
const sequelize = require('../config/database');
const schema = require('./schema');
const { stakeholderTemplateRedisKey, communicationTemplateRedisKey, changeImpactTemplateRedisKey } = require('../utils/redis-key');
const { invalidateCITableCache } = require('../utils/invalidate-ci-table-cache');
const {invalidateFilterMetadataCache} = require('../utils/invalidate-filter-meta-data-cache')

const handler = async function (context, req) {
  const type = req.query.type;
  const projectId = req.body.projectId;

  if (type === Constant.DELETE_STAKEHOLDER_TYPE.VALIDATION) {
    await handleValidation(context, req);
  } else if (type === Constant.DELETE_STAKEHOLDER_TYPE.DELETE) {
    await handleDelete(context, req);
  } else if (type === Constant.DELETE_STAKEHOLDER_TYPE.REASSIGN) {
    await handleReassign(context, req);
  }
  await invalidateSHTableCache(context.clientUId, projectId);
  await redis.del(stakeholderTemplateRedisKey(context.clientUId, projectId))
  await redis.del(communicationTemplateRedisKey(context.clientUId, projectId))
  await redis.del(changeImpactTemplateRedisKey(context.clientUId, projectId))
  await invalidateCITableCache(context, projectId)
  await invalidateFilterMetadataCache(projectId);
};

async function handleValidation(context, req) {
  try {
    const { projectId, stakeholderId } = req.body;

    const result = await deleteStakeholderValidation(context, projectId, stakeholderId);

    if (result && result.hasUniqueAssociation === false) {
      context.res.body = {
        success: true,
        data: {
          hasUniqueAssociation: result?.hasUniqueAssociation,
        },
      };
    } else {
      context.res.body = {
        success: true,
        data: {
          hasUniqueAssociation:result?.hasUniqueAssociation,
          impactedChangeImpacts: result?.impactedChangeImpacts,
          //? JSON.parse(result.impactedChangeImpacts) : null,
          impactedCommunications: result?.impactedCommunications, 
          //? JSON.parse(result.impactedCommunications) : null,
          stakeholders: result?.stakeholders 
          //? JSON.parse(result.stakeholders) : null,
        },
      };
    }


  } catch (error) {
     if (error) {
       throw new CustomError(error.message, error.status, error.body)
     } else {
       throw new InternalError(error)
     }
  }

}

async function handleDelete(context, req) {
  try {
    const { projectId, stakeholderId } = req.body;


    const result = await deleteStakeholder(context, projectId, stakeholderId);
    
    context.res.body = {
      success: true,
      data: {
        id: result?.id,
        name: result?.name,
      },
    };

  } catch (error) {
    if (error) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error)
    }
  }
}

async function handleReassign(context, req) {
  try {
    const { stakeholderId, projectId, newStakeholderId } = req.body;



    const result = await deleteStakeholderReassign(context, stakeholderId, projectId, newStakeholderId);
    
    context.res.body = {
      success: true,
      data: {
        id: result?.id,
        name: result?.name,
      },
    };
    
  } catch (error) {
    if (error.status) {
      throw new CustomError(error.message, error.status, error.body)
    } else {
      throw new InternalError(error)
    }
  }
}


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
            return { ...req.query, ...req.body};
        },
        transformErrorMessage: (message) => {
            if (message.includes('must be')) {
              throw new CustomError(message, 422, {
                success: false,
                error: message,
              })
            } else throw new CustomError(message, 400, {
              success: false,
              error: message,
            })
        },
    }),
    clientRecordGuard(async (_ctx, req) => {
        return retrieveClientUIdFromProjectUId(sequelize, req.body.projectId);
    }),
    writeGuard({
        sequelize,
        redis,
        getIds: (_, req) => [req.body.projectId],
        getLevel: () => 'PROJECT'
      }),
    ],
    handler,
    [],
    sequelize,
    redis,
)
