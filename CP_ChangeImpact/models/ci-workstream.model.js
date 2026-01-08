const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ChangeImpactModel } = require('./change-impact.model')
const { ProjectWorkstreamModel } = require('./project-workstream.model')

const CIWorkstreamModel = sequelize.define('CIWorkstreamMap', {
  uid: {
    field: 'CIWorkstreamMapUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'CIWorkstreamMapId',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  changeImpactUId: {
    field: 'ChangeImpactUId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: ChangeImpactModel,
      key: 'ChangeImpactUId',
    },
    unique: 'Unique_CIWorkstreamMap',
  },
  workstreamUId: {
    field: 'WorkstreamUId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: ProjectWorkstreamModel,
      key: 'WorkstreamUId',
    },
    unique: 'Unique_CIWorkstreamMap',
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

ChangeImpactModel.belongsToMany(ProjectWorkstreamModel, {
  through: CIWorkstreamModel,
  as: 'workstreams',
  foreignKey: 'ChangeImpactUId',
})

ProjectWorkstreamModel.belongsToMany(ChangeImpactModel, {
  through: CIWorkstreamModel,
  as: 'changeImpacts',
  foreignKey: 'WorkstreamUId',
})

module.exports = {
  CIWorkstreamModel,
}
