const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProjectStakeholderGroupMap = sequelize.define('ProjectLevel04Map', {
  // Model attributes are defined here
  ProjectLevel04MapUId: {
    type: DataTypes.UUID,
    autoIncrement: true,
    primaryKey: true,
  },
  ProjectLevel04MapId: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  ProjectUId: {
    type: DataTypes.UUID,
    allowNull: false,
  },
  Level04UId: {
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

module.exports = ProjectStakeholderGroupMap
