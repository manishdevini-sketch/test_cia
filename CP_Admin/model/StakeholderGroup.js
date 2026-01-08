const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const StakeholderGroup = sequelize.define(
  'Level04',
  {
    // Model attributes are defined here
    StakeholderID: {
      type: DataTypes.UUID,
      autoIncrement: true,
      primaryKey: true,
      field: 'Level04UId',
    },
    Level04Id: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    Name: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    GroupDescription: {
      type: DataTypes.STRING,
    },
    MotivationsDesc: {
      type: DataTypes.STRING,
    },
    ConcernsDesc: {
      type: DataTypes.STRING,
    },
    TGPSLink: {
      type: DataTypes.STRING,
    },
    TGPSMapZone: {
      type: DataTypes.STRING,
    },
    EstimateNoOfEmployees: {
      type: DataTypes.STRING,
    },
    ReasonForModification: {
      type: DataTypes.STRING,
    },
    InfluenceLevel: {
      type: DataTypes.INTEGER,
    },
    Involvement: {
      type: DataTypes.INTEGER,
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
  },
  {
    freezeTableName: true,
  }
)

module.exports = StakeholderGroup
