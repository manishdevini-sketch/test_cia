/* istanbul ignore file */
const {
  middleware,
  InternalError,
  BadRequestError,
  routeGuard,
  readGuard,
  API_ROLES,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
  getShgRecommendationV2,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const constant = require('../config/constant');
const sequelize = require('../config/database');
const { redis } = require('../redis');

/**
 * method to get top 3 stakeholder by ChangeIntensity Score
 *  @param {*} id projectId
 */
const handler = async function (context, req) {
  context.log('JavaScript HTTP trigger function processed a request.');
  try {
    const { projectId } = req.query;
    const result = await getShgRecommendationV2(projectId, sequelize, context);

    let extractedResult;
    if(result != constant.No_Records)
      {
        extractedResult = result.length != 0 ? result  : null
      }else{
        extractedResult = null
      }
    

    context.res.body = {
      success: true,
      data:  extractedResult
    };
  } catch (err) {
    throw new InternalError(err);
  }
};

const schema = joi.object().keys({
  projectId: joi.string().guid({ version: 'uuidv4' }).required(),
});

module.exports = middleware(
  [
    routeGuard([
      API_ROLES.EnterpriseAdminEditor,
      API_ROLES.EnterpriseAdminViewer,
      API_ROLES.OrganizationEditor,
      API_ROLES.OrganizationViewer,
      API_ROLES.ProgramEditor,
      API_ROLES.ProgramViewer,
      API_ROLES.ProjectEditor,
      API_ROLES.ProjectViewer,
    ]),
    requestValidation(schema, {
      extractValidationContentFromRequest: (context, req) => req.query,
      transformErrorMessage: (message) => {
        throw new BadRequestError(message);
      },
    }),
    clientRecordGuard(async (_ctx, req) =>
      retrieveClientUIdFromProjectUId(sequelize, req.query.projectId),
    ),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.projectId],
      getLevel: (ctx, req) => constant.Ids_Level_Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
