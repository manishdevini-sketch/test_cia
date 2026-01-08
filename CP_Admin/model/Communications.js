const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Communication = sequelize.define(
  'Communication',
  {
    // Model attributes are defined here
    CommunicationUId: {
      type: DataTypes.UUID,
      autoIncrement: true,
      primaryKey: true,
    },
    CommunicationId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    Title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Description: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Status: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ChannelUId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    StartDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    EndDate: {
      type: DataTypes.DATE,
      allowNull: true,
    },
    Priority: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Frequency: {
      type: DataTypes.STRING,
    },
    Owner: {
      type: DataTypes.STRING,
    },
    Approver: {
      type: DataTypes.STRING,
    },
    Sender: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    LegalContact: {
      type: DataTypes.STRING,
    },
    InternalOrExternal: {
      type: DataTypes.STRING,
    },
    ContentSources: {
      type: DataTypes.STRING,
    },
    EngagementLevel: {
      type: DataTypes.INTEGER,
    },
    Notes: {
      type: DataTypes.STRING,
    },
    ProjectUId: {
      type: DataTypes.UUID,
      allowNull: true,
    },
    Completiondate: {
      type: DataTypes.DATE,
      allowNull: true,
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
      allowNull: false,
    },
    ModifiedBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    ModifiedOn: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    freezeTableName: true,
  }
)

module.exports = Communication
