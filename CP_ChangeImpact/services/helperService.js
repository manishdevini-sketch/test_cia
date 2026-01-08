const { omit, get, flatten } = require('lodash')

const prepareData = (projectUId, payload) => {
  return payload.map((value) => {
    const { projectDependencies, ...changeImpactData } = omit(value, [
      'stakeholders',
      'locations',
      'workstreams',
    ])

    if (projectDependencies && projectDependencies.length) {
      changeImpactData.projectDependencies = projectDependencies.join(',')
    }

    return { ...changeImpactData, projectUId }
  })
}

const prepareStakeholders = (payload, ci) => {
  return flatten(
    payload.map((value, index) =>
      get(value, 'stakeholders', []).map((sh) => ({
        changeImpactUId: ci[index].dataValues.uid,
        ...sh,
      }))
    )
  )
}

const prepareLocations = (payload, ci) => {
  return payload
    .map((value, index) => {
      const loc = get(value, 'locations')
      return loc
        ? {
            changeImpactUId: ci[index].dataValues.uid,
            ...loc,
          }
        : null
    })
    .filter(Boolean)
}

const prepareWorkstreams = (payload, ci) => {
  return flatten(
    payload.map((value, index) =>
      get(value, 'workstreams', []).map((workstreamUId) => ({
        changeImpactUId: ci[index].dataValues.uid,
        workstreamUId,
      }))
    )
  ).filter(Boolean)
}

const bulkCreateIfNotEmpty = async (model, data, transaction) => {
  if (data && data.length) {
    await model.bulkCreate(data, { transaction })
  }
}

module.exports = {
  prepareData,
  prepareStakeholders,
  prepareLocations,
  prepareWorkstreams,
  bulkCreateIfNotEmpty,
}