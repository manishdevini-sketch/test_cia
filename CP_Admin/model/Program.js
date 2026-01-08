const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const Program = sequelize.define('Program', {
  ProgramUId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  ProgramId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  Name: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  Description: {
    type: DataTypes.STRING,
  },
  Sponsor: {
    type: DataTypes.STRING,
  },
  ProgramLead: {
    type: DataTypes.STRING,
  },
  ClientUId: {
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
  Status: {
    type: DataTypes.STRING,
  },
})

module.exports = Program
