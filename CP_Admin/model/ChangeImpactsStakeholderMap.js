const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ChangeImpactsStakeholderMap = sequelize.define('CILevel04Map', {
  // Model attributes are defined here
  CILevel04MapUId: {
    type: DataTypes.UUID,
    primaryKey: true,
    autoIncrement: true,
  },
  CILevel04MapId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  ChangeImpactUId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  Level04UId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  PerceptionOfChange: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  RowStatusUId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  CorrelationUId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  CreatedBy: {
    type: DataTypes.UUID,
  },
  ModifiedBy: {
    type: DataTypes.UUID,
  },
  CreatedOn: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  ModifiedOn: {
    type: DataTypes.DATE,
    allowNull: false,
  },
})

module.exports = ChangeImpactsStakeholderMap
