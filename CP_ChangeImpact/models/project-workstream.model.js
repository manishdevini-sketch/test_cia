const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ProjectWorkstreamModel = sequelize.define('ProjectWorkStreamMap', {
  uid: {
    field: 'ProjectWorkStreamMapUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'ProjectWorkStreamMapId',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  name: {
    field: 'WorkStreamName',
    type: DataTypes.STRING(256),
  },
  createdAt: {
    field: 'CreatedOn',
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.literal('getdate()'),
  },
  updatedAt: {
    field: 'ModifiedOn',
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: sequelize.literal('getdate()'),
  },
})

module.exports = {
  ProjectWorkstreamModel,
}
