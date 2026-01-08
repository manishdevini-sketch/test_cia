const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ClientModel } = require('./Client.model')

const Location1Model = sequelize.define('Location1', {
  uid: {
    field: 'Location1UId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'Location1Id',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  clientUId: {
    field: 'ClientUId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: ClientModel,
      key: 'ClientUId',
    },
  },
  locationLevel1: {
    field: 'LocationLevel1',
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

ClientModel.hasMany(Location1Model, { as: 'locations' })
Location1Model.belongsTo(ClientModel, { as: 'client' })

module.exports = {
  Location1Model,
}
