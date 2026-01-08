const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const SubBusinessArea = sequelize.define('sub_business_area', {
  // Model attributes are defined here
  SubBusinessAreaId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    field: 'sub_business_area_id',
  },
  SubBusinessArea: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'sub_business_area',
  },
  BusinessAreaId: {
    type: DataTypes.INTEGER,
    field: 'business_area_id',
  },
  CreatedBy: {
    type: DataTypes.STRING,
    field: 'created_by',
  },
  ModifiedBy: {
    type: DataTypes.STRING,
    field: 'modified_by',
  },
  BeforeModifiedValue: {
    type: DataTypes.STRING,
    field: 'before_modified_value',
  },
})

module.exports = SubBusinessArea
