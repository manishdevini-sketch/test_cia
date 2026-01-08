const ChangeImpact = require('../ChangeImpact')
const ChangeImpactsStakeholderMap = require('../ChangeImpactsStakeholderMap')
const Communication = require('../Communications')
const CommunicationStakeholderMap = require('../CommunicationStakeholderMap')
const EmployeeInfo = require('../EmployeeInfo')
const EmployeeStakeholderGroupMap = require('../EmployeeStakeholderGroupMap')
const Project = require('../Project')
const ProjectStakeholderGroupMap = require('../ProjectStakeholderGroupMap')
const StakeholderGroup = require('../StakeholderGroup')
const SubBusinessArea = require('../SubBusinessArea')
const StakeholderPersonaMap = require('../StakeholderPersonaMap')

const StakeholderGroupDB = StakeholderGroup
StakeholderGroupDB.belongsToMany(Project, {
  through: ProjectStakeholderGroupMap,
  foreignKey: 'StakeholderGroupID',
})
StakeholderGroupDB.belongsToMany(ChangeImpact, {
  through: ChangeImpactsStakeholderMap,
  foreignKey: 'StakeholderID',
  as: 'ChangeImpactsStakeholderMap',
})
StakeholderGroupDB.belongsToMany(Communication, {
  through: CommunicationStakeholderMap,
  foreignKey: 'StakeholderID',
})
StakeholderGroupDB.belongsToMany(EmployeeInfo, {
  through: EmployeeStakeholderGroupMap,
  foreignKey: 'StakeholderID',
  sourceKey: 'StakeholderID',
})

StakeholderGroupDB.belongsTo(SubBusinessArea, {
  foreignKey: 'SubBusinessAreaId',
  // as: "SubBusinessAreas",
})
StakeholderGroupDB.hasMany(StakeholderPersonaMap, {
  foreignKey: 'StakeholderId',
  sourceKey: 'StakeholderID',
  as: 'Personas',
})
StakeholderGroupDB.hasMany(CommunicationStakeholderMap, {
  foreignKey: 'StakeholderID',
  sourceKey: 'StakeholderID',
  as: 'CommunicationStakeholderMaps',
})
module.exports = StakeholderGroupDB
