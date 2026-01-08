const csv = require('csvtojson')

const convertCsvBodyToArray = async (_, req) => {
  const csvRows = await csv({
    colParser: {
      degreeOfImpactPeople: 'number',
      degreeOfImpactProcess: 'number',
      degreeOfImpactTechnology: 'number',
      stakeholders: JSON.parse,
      locations: JSON.parse,
      workstreams: JSON.parse,
      projectDependencies: JSON.parse,
    },
    ignoreEmpty: true,
  }).fromString(req.body.toString())

  req.body = csvRows
}

module.exports = {
  convertCsvBodyToArray,
}
