const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ChangeImpactModel } = require('./change-impact.model')
const { Location1Model } = require('./Location1.model')
const { Location2Model } = require('./Location2.model')
const { Location3Model } = require('./Location3.model')

const CILocationModel = sequelize.define('CILevel04Location', {
  uid: {
    field: 'CILevel04LocationUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'CILevel04LocationId',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  changeImpactUId: {
    field: 'ChangeImpactUId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: ChangeImpactModel,
      key: 'ChangeImpactUId',
    },
  },
  location1: {
    field: 'Location1UId',
    type: DataTypes.UUID,
    references: {
      model: Location1Model,
      key: 'Location1UId',
    },
  },
  location2: {
    field: 'Location2UId',
    type: DataTypes.UUID,
    references: {
      model: Location2Model,
      key: 'Location2UId',
    },
  },
  location3: {
    field: 'Location3UId',
    type: DataTypes.UUID,
    references: {
      model: Location3Model,
      key: 'Location3UId',
    },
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

ChangeImpactModel.belongsToMany(Location1Model, {
  through: CILocationModel,
  as: 'location1',
  foreignKey: 'ChangeImpactUId',
})
ChangeImpactModel.belongsToMany(Location2Model, {
  through: CILocationModel,
  as: 'location2',
  foreignKey: 'ChangeImpactUId',
})
ChangeImpactModel.belongsToMany(Location3Model, {
  through: CILocationModel,
  as: 'location3',
  foreignKey: 'ChangeImpactUId',
})
Location1Model.belongsToMany(ChangeImpactModel, {
  through: CILocationModel,
  as: 'changeImpacts',
  foreignKey: 'Location1UId',
})
Location2Model.belongsToMany(ChangeImpactModel, {
  through: CILocationModel,
  as: 'changeImpacts',
  foreignKey: 'Location2UId',
})
Location3Model.belongsToMany(ChangeImpactModel, {
  through: CILocationModel,
  as: 'changeImpacts',
  foreignKey: 'Location3UId',
})

module.exports = {
  CILocationModel,
}
