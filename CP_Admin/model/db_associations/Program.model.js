const Program = require('../Program')
const Project = require('../Project')
const ProgramProjectPhase = require('../ProgramProjectPhase')
const ProgramOverviewDetails = require('../ProgramOverviewDetails')

const ProgramDB = Program

ProgramDB.hasMany(Project, { foreignKey: 'ProgramUId' })
ProgramDB.hasMany(ProgramProjectPhase, { foreignKey: 'ProgramUId' })
ProgramDB.hasOne(ProgramOverviewDetails, {
  foreignKey: 'ProgramUId',
  targetKey: 'ProgramUId',
  as: 'ProgramOverviewDetails',
})

module.exports = { ProgramDB }
