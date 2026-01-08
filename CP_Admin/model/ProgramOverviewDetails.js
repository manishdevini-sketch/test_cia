const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProgramOverviewDetails = sequelize.define('ProgramOverviewDetails', {
  // Model attributes are defined here
  ProgramOverviewUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false,
    field: 'ProgramOverviewUId',
  },

  ProgramOverviewId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    field: 'ProgramOverviewId',
  },
  ClientUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    field: 'ClientUId',
  },
  ProgramUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    field: 'ProgramUId',
  },
  RiskProfileScore: {
    type: DataTypes.FLOAT,
    allowNull: false,
    field: 'RiskProfileScore',
  },
  RiskProfileCategory: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'RiskProfileCategory',
  },
  CompletionPercentage: {
    type: DataTypes.FLOAT,
    allowNull: false,
    field: 'CompletionPercentage',
  },
  CompletionStatus: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'CompletionStatus',
  },
  RowStatusUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    field: 'RowStatusUId',
  },
  LastModified: {
    allowNull: false,
    type: DataTypes.DATE,
    field: 'LastModified',
  },
})

module.exports = ProgramOverviewDetails
