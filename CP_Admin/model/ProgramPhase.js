const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProgramPhase = sequelize.define('ProgramPhaseMap', {
  // Model attributes are defined here
  ProgramPhaseUId: {
    type: DataTypes.UUID,
    autoIncrement: true,
    primaryKey: true,
  },
  ProgramPhaseId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  PhaseDescription: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  StartDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  EndDate: {
    type: DataTypes.DATE,
    allowNull: false,
  },
  ProgramUId: {
    type: DataTypes.UUID,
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

module.exports = ProgramPhase
