const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProgramProjectPhase = sequelize.define('ProgramPhaseMap', {
  // Model attributes are defined here
  PhaseID: {
    type: DataTypes.UUID,
    autoIncrement: true,
    primaryKey: true,
    field: 'ProgramPhaseUId',
  },
  PhaseDesc: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'PhaseDescription',
  },
  StartDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'StartDate',
  },
  EndDate: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'EndDate',
  },
  ProgramId: {
    type: DataTypes.UUID,
    field: 'ProgramUId',
  },
})

module.exports = ProgramProjectPhase
