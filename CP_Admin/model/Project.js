const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Project = sequelize.define(
  'Project',
  {
    // Model attributes are defined here
    ProjectUId: {
      type: DataTypes.UUID,
      autoIncrement: true,
      primaryKey: true,
    },
    ProjectId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    Name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ProgramUId: {
      type: DataTypes.UUID,
    },
    ProjectDescription: {
      type: DataTypes.STRING,
    },
    ProjectSponsers: {
      type: DataTypes.STRING,
    },
    ChangeManagementLeads: {
      type: DataTypes.STRING,
    },
    ProjectLocations: {
      type: DataTypes.STRING,
    },
    RestrictedAccess: {
      type: DataTypes.INTEGER,
    },
    EndDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    StartDate: {
      type: DataTypes.DATE,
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
    Status: {
      type: DataTypes.STRING,
    },
  },
  {
    freezeTableName: true,
  }
)

module.exports = Project
