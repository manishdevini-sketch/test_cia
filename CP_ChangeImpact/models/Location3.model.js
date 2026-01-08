const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { Location2Model } = require('./Location2.model')

const Location3Model = sequelize.define('Location3', {
  uid: {
    field: 'Location3UId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'Location3Id',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  location2UId: {
    field: 'Location2UId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: Location2Model,
      key: 'Location2UId',
    },
  },
  locationLevel3: {
    field: 'LocationLevel3',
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

Location2Model.hasMany(Location3Model, { as: 'location3' })
Location3Model.belongsTo(Location2Model, { as: 'location2' })

module.exports = {
  Location3Model,
}
