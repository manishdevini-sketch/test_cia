const {
  getCommunicationRecommendationRibbonWidgetData,
} = require('../controller/RecommendationRibbonController');
const {
  middleware,
  InternalError,
  DataNotFound,
  API_ROLES,
  routeGuard,
  readGuard,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const constant = require('../config/constant');
const sequelize = require('../config/database');
const { redis } = require('../redis');

const handler = async function (context, req) {
  try {
    const { projectId } = req.query;
    const emailId = context.email;

    const response = await getCommunicationRecommendationRibbonWidgetData(
      projectId,
      emailId,
    );
    context.res.body = {
      success: true,
      data: response,
    };
  } catch (error) {
    if (error.status == 404) {
      throw new DataNotFound('Id does not exist in DB');
    }
    throw new InternalError(error.message);
  }
};

const querySchemas = joi.object().keys({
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
    requestValidation(querySchemas, {
      extractValidationContentFromRequest: (context, req) => {
        return req.query;
      },
    }),
    clientRecordGuard(async (_ctx, req) => {
      return retrieveClientUIdFromProjectUId(sequelize, req.query.projectId);
    }),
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
