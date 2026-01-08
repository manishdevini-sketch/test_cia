const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ProgramModel } = require('./Program.model')

const ProjectModel = sequelize.define('Project', {
  uid: {
    field: 'ProjectUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'ProjectUId',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  programUId: {
    field: 'ProgramUId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: ProgramModel,
      key: 'ProgramUId',
    },
  },
  name: {
    field: 'Name',
    type: DataTypes.STRING(256),
    allowNull: false,
  },
  description: {
    field: 'ProjectDescription',
    type: DataTypes.STRING(2000),
  },
  sponsers: {
    field: 'ProjectSponsers',
    type: DataTypes.STRING(2000),
  },
  changeManagementLeads: {
    field: 'ProjectSponsers',
    type: DataTypes.STRING(256),
  },
  locations: {
    field: 'ProjectLocations',
    type: DataTypes.STRING(256),
  },
  restrictedAccess: {
    field: 'RestrictedAccess',
    type: DataTypes.INTEGER,
  },
  startDate: {
    field: 'StartDate',
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  endDate: {
    field: 'EndDate',
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  status: {
    field: 'Status',
    type: DataTypes.STRING(256),
  },
  createdAt: {
    field: 'CreatedOn',
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.literal('getdate()'),
  },
  updatedAt: {
    field: 'ModifiedOn',
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.literal('getdate()'),
  },
})

ProgramModel.hasMany(ProjectModel, { as: 'projects' })
ProjectModel.belongsTo(ProgramModel, {
  as: 'program',
  foreignKey: ProjectModel.programUId,
})

module.exports = {
  ProjectModel,
}
