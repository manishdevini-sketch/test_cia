const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProjectOverviewDetails = sequelize.define('ProjectOverviewDetails', {
  // Model attributes are defined here
  ProjectOverviewUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
    allowNull: false,
    field: 'ProjectOverviewUId',
  },

  ProjectOverviewId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    field: 'ProjectOverviewId',
  },
  ClientUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    field: 'ClientUId',
  },
  ProjectUId: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    allowNull: false,
    field: 'ProjectUId',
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
  // CreatedOn: {
  //   type: DataTypes.DATE,
  //   allowNull: false,
  //   field: "CreatedOn",
  // },
  // ModifiedOn: {
  //   type: DataTypes.DATE,
  //   allowNull: false,
  //   field: "ModifiedOn",
  // },
})

module.exports = ProjectOverviewDetails
