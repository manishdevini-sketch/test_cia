const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const StakeholderModel = sequelize.define('Level04', {
  uid: {
    field: 'Level04UId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'Level04Id',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  name: {
    field: 'Name',
    type: DataTypes.STRING(256),
    allowNull: false,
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
  StakeholderModel,
}
