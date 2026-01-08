const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProjectPhaseMap = sequelize.define('ProjectPhaseMap', {
  // Model attributes are defined here
  ProjectPhaseUId: {
    type: DataTypes.UUID,
    autoIncrement: true,
    primaryKey: true,
  },
  ProjectPhaseId: {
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
  ProjectUId: {
    type: DataTypes.UUID,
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

module.exports = ProjectPhaseMap
