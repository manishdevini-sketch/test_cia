const Project = require('../Project')
const ProjectStakeholderGroupMap = require('../ProjectStakeholderGroupMap')
const StakeholderGroup = require('../StakeholderGroup')

const ProjectStakeholderGroupMapDB = ProjectStakeholderGroupMap
ProjectStakeholderGroupMapDB.belongsTo(StakeholderGroup, {
  foreignKey: 'Level04UId',
  sourceKey: 'Level04UId',
})
ProjectStakeholderGroupMapDB.belongsTo(Project, {
  foreignKey: 'ProjectUId',
  sourceKey: 'ProjectUId',
})

module.exports = ProjectStakeholderGroupMapDB
