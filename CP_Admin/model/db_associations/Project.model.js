const ChangeImpact = require('../ChangeImpact')
const Project = require('../Project')
const ProjectStakeholderGroupMap = require('../ProjectStakeholderGroupMap')
const StakeholderGroup = require('../StakeholderGroup')
const ProgramProjectPhase = require('../ProgramProjectPhase')
const Communication = require('../Communications')
const ProjectOverviewDetails = require('../ProjectOverviewDetails')
const Program = require('../Program')

const ProjectDB = Project
ProjectDB.belongsToMany(StakeholderGroup, {
  through: ProjectStakeholderGroupMap,
  foreignKey: 'ProjectUId',
})
ProjectDB.hasMany(ChangeImpact, { foreignKey: 'ProjectUId' })
ProjectDB.hasMany(ProgramProjectPhase, { foreignKey: 'ProjectUId' })
ProjectDB.hasMany(Communication, { foreignKey: 'ProjectUId' })
ProjectDB.hasOne(ProjectOverviewDetails, {
  foreignKey: 'ProjectUId',
  targetKey: 'ProjectUId',
  as: 'ProjectOverviewDetails',
})
ProjectDB.belongsTo(Program, {
  foreignKey: 'ProgramUId',
  targetKey: 'ProgramUId',
})

module.exports = { ProjectDB }
