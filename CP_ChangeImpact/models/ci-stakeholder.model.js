const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ChangeImpactModel } = require('./change-impact.model')
const { StakeholderModel } = require('./Stakeholder.model')

const CIStakeholderModel = sequelize.define('CILevel04Map', {
  uid: {
    field: 'CILevel04MapUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'CILevel04MapId',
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
    unique: 'Unique_CIStakeholderMap',
  },
  stakeholderUId: {
    field: 'Level04UId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: StakeholderModel,
      key: 'Level04UId',
    },
    unique: 'Unique_CIStakeholderMap',
  },
  perceptionOfChange: {
    field: 'PerceptionOfChange',
    type: DataTypes.STRING(256),
    allowNull: false,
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

ChangeImpactModel.belongsToMany(StakeholderModel, {
  through: CIStakeholderModel,
  as: 'stakeholders',
  foreignKey: 'ChangeImpactUId',
})

StakeholderModel.belongsToMany(ChangeImpactModel, {
  through: CIStakeholderModel,
  as: 'changeImpacts',
  foreignKey: 'Level04UId',
})

module.exports = {
  CIStakeholderModel,
}
