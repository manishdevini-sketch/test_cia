const { CustomError } = require('@cp/common')
const { dateValidation, validateKeys, validateTextFields } = require('../utils/utils')
const constant = require('../config/constant')


const projectSchemaValidation = (_, req) => {
  const data = req.body

  if (data.phases) {
    dateValidation(data.phases)
  }


}


const validateUpdateProjectReqBody = async (context, req) => {
  if (!req.body)
    throw new CustomError('No request body passed', 400, {
      success: false,
      error: constant.INVALIDDATAPROVIDED,
    })

  const body = req.body
  
  // workstreams
  const allowedWorkStreamParams = ['id', 'name', 'identityLead']
  if (body.workstreams !== null && body.workstreams !== '' && body.workstreams?.length > 0 && body.workstreams !== undefined) {
    body.workstreams?.forEach((workstream) => {
      validateKeys(workstream, allowedWorkStreamParams, 'workstreams')
    })
  }

  // phases, workstreams
  const allowedPhasesParams = [
    'id',
    'name',
    'startDate',
    'endDate',
    'milestones',
  ]
  const allowedMilestonesParams = ['id', 'name', 'eventDate']
  body.phases?.forEach((phase) => {
    validateKeys(phase, allowedPhasesParams, 'phases')
    if (phase.milestones !== null && phase.milestones !== '' && phase.milestones.length > 0 && phase.milestones !== undefined) {
      phase?.milestones?.forEach((milestone) => {
        validateKeys(milestone, allowedMilestonesParams, 'milestones')
      })
    }
  })

  // Filter out empty strings or nulls if status is draft
  if (body.workstreams !== null && body.workstreams !== '' && body.workstreams?.length > 0 && body.workstreams !== undefined) {
    body.workstreams = body?.workstreams?.filter((workstream) => workstream?.name !== '')
    if (body?.workstreams?.length === 0) {
      delete body.workstreams;
    }
  }
  if (body.status === 'Draft' && body.phases && body.phases.length > 0) {
    body.phases.forEach((phase) => {
      if (phase.milestones && phase.milestones.length === 0) {
        delete phase.milestones;
      } else if (phase.milestone !== null && phase.milestone !== '' && phase.milestone !== undefined) {
        phase.milestones = phase.milestones?.filter((milestone) => milestone?.milestone !== '' && milestone?.eventDate !== '');
      }
      if (!phase.name && !phase.startDate && !phase.endDate && (!phase.milestones || phase.milestones.length === 0)) {
        delete body.phases;
      }
    });
    if (body?.phases?.every((phase) => !phase.milestones)) {
      delete body.phases;
    }
  }
}

const validateCreateProjectReqBody = async (context, req) => {
  if (!req.body)
    throw new CustomError('No request body passed', 400, {
      success: false,
      error: constant.INVALIDDATAPROVIDED,
    })

  const body = req.body
  // validate text fields
  if (body)
    validateTextFields(body, constant.levels.PROJECT)

  // workstreams
  const allowedWorkStreamParams = ['name', 'identityLead']
  if (body.workstreams !== null && body.workstreams !== '' && body.workstreams?.length > 0 && body.workstreams !== undefined) {
    body.workstreams?.forEach((workstream) => {
      validateKeys(workstream, allowedWorkStreamParams, 'workstreams')
    })
  }
  // phases, workstreams
  const allowedPhasesParams = [
    'name',
    'startDate',
    'endDate',
    'milestones',
  ]
  const allowedMilestonesParams = ['name', 'eventDate']
  body.phases?.forEach((phase) => {
    validateKeys(phase, allowedPhasesParams, 'phases')
    if (phase.milestones !== null && phase.milestones !== '' && phase.milestones?.length > 0 && phase.milestones !== undefined) {
      phase?.milestones?.forEach((milestone) => {
        validateKeys(milestone, allowedMilestonesParams, 'milestones')
      })
    }
  })

  // Filter out empty strings or nulls if status is draft
  if (body.workstreams !== null && body.workstreams !== '' && body.workstreams?.length > 0 && body.workstreams !== undefined) {
    body.workstreams = body?.workstreams?.filter((workstream) => workstream?.name !== '')
    if (body?.workstreams?.length === 0) {
      delete body.workstreams;
    }
  }

  if (body.status === 'Draft' && body.phases && body.phases.length > 0) {
    body.phases.forEach((phase) => {
      if (phase.milestones && phase.milestones?.length === 0) {
        delete phase.milestones;
      } else if (phase.milestone !== null && phase.milestone !== '' && phase.milestone !== undefined) {
        phase.milestones = phase.milestones?.filter((milestone) => milestone?.milestone !== '' && milestone?.eventDate !== '');
      }

      if (!phase.name && !phase.startDate && !phase.endDate && (!phase.milestones || phase.milestones?.length === 0)) {
        delete body.phases;
      }
    });

  }


}

const validateGetProjectsParams = async (context, req) => {
  if (!req.query)
    throw new CustomError('No query params passed', 400, {
      success: false,
      error: constant.INVALIDDATAPROVIDED,
    })

  const query = req.query
  const allowedParams = [
    'programId'
  ]

  // data
  validateKeys(query, allowedParams, 'query params')
}

module.exports = {
  projectSchemaValidation,
  validateUpdateProjectReqBody,
  validateCreateProjectReqBody,
  validateGetProjectsParams
}
