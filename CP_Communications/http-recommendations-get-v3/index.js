const {
  middleware,
  InternalError,
  BadRequestError,
  routeGuard,
  readGuard,
  API_ROLES,
  clientRecordGuard,
  retrieveClientUIdFromProjectUId,
  retrieveClientUIdFromProgramUId,
  getShgRecommendationV3,
  IDS_LEVEL,
} = require('@cp/common');
const { requestValidation } = require('@senacor/azure-function-middleware');
const joi = require('joi');
const constant = require('../config/constant');
const sequelize = require('../config/database'); 
const mssqlDB = require('../config/mssqldatabase')


const { redis } = require('../redis');


/**
 * method to get top 3 stakeholder by ChangeIntensity Score
 *  @param {*} id projectId or programId
 *  @param {*} level level of id
 */
const handler = async function (context, req) {
  context.log('JavaScript HTTP trigger function processed a request.');
  try {
    const { id, level } = req.query;
    const result = await getShgRecommendationV3(id, level, mssqlDB, context);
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
  id: joi.string().guid({ version: 'uuidv4' }).required(),
  level: joi.string().valid(constant.level.PROGRAM, constant.level.PROJECT).required(),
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
    clientRecordGuard(async (_ctx, req) => {
      return req.query.level === IDS_LEVEL.Program
      ? retrieveClientUIdFromProgramUId(sequelize, req.query.id)
      : retrieveClientUIdFromProjectUId(sequelize, req.query.id)
    }),
    readGuard({
      sequelize,
      redis,
      getIds: (ctx, req) => [req.query.id],
      getLevel: (ctx, req) => 
        req.query.level === IDS_LEVEL.Program ? IDS_LEVEL.Program : IDS_LEVEL.Project,
    }),
  ],
  handler,
  [],
  sequelize,
  redis,
);
