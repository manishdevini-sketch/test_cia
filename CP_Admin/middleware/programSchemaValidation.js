const { dateValidation, validateTextFields } = require('../utils/utils')
const { schema } = require('../http-program-post/schema')
const { validateKeys } = require('../utils/utils')
const constant = require('../config/constant')


const getDataSchema = () => {
  return schema
}

async function programSchemaValidation(ctx, req) {
  dateValidation(req.body.phases)
}

const validateGetProgramReq = async (context, req) => {

  const allowedParams = ['clientId', 'programId']
  // data
  validateKeys(req.query, allowedParams, 'request body')
}

const validateProgramReqBody = async (context, req) => {
  const body = req.body

  if (body.status === 'Draft' && body.phases && body.phases.length > 0) {
    body.phases.forEach((phase) => {
      if (phase.milestones && phase.milestones?.length === 0) {
        delete phase.milestones;
      } else if (phase.milestone !== null && phase.milestone !== '' && phase.milestone !== undefined) {
        phase.milestones = phase.milestones?.filter((milestone) => milestone?.milestone !== '' && milestone?.eventDate !== '' && milestone?.eventDate !== null);
      }

      if (!phase.name && !phase.startDate && !phase.endDate && (!phase.milestones || phase.milestones?.length === 0)) {
        delete body.phases;
      }
    });
    
  }
  // validate text fields
  validateTextFields(body, constant.levels.PROGRAM)
}

module.exports = {
  getDataSchema,
  programSchemaValidation,
  validateGetProgramReq,
  validateProgramReqBody
}
