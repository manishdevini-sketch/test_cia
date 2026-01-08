const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { Location1Model } = require('./Location1.model')

const Location2Model = sequelize.define('Location2', {
  uid: {
    field: 'Location2UId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'Location2Id',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  location1UId: {
    field: 'Location1UId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Location1Model,
      key: 'Location1UId',
    },
  },
  locationLevel2: {
    field: 'LocationLevel2',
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

Location1Model.hasMany(Location2Model, { as: 'location2' })
Location2Model.belongsTo(Location1Model, { as: 'location1' })

module.exports = {
  Location2Model,
}
