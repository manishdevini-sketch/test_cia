const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ClientModel = sequelize.define('Client', {
  uid: {
    field: 'ClientUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'ClientId',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  name: {
    field: 'Name',
    type: DataTypes.STRING(256),
    allowNull: false,
  },
  industry: {
    field: 'Industry',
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
  ClientModel,
}
