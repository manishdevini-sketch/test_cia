const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const EmployeeInfo = sequelize.define('employee_info', {
  EmployeeID: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    field: 'employee_id',
  },
  FirstName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'first_name',
  },
  LastName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'last_name',
  },
  JobTitle: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'job_title',
  },
  EmailAddress: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'email_address',
  },
  WorkLocationCountryID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'work_location_country_id',
  },
  WorkLocationCityID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'work_location_city_id',
  },
  OID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'organization_id',
  },
  BusinessAreaID: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'business_area_id',
  },
  SubBusinessAreaID: {
    type: DataTypes.INTEGER,
    allowNull: true,
    field: 'sub_business_area_id',
  },
  ModifiedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'modified_by',
  },
  CreatedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'created_by',
  },
  CreatedOn: {
    type: DataTypes.DATE,
    field: 'created_on',
  },
  ModifiedOn: {
    type: DataTypes.DATE,
    field: 'modified_on',
  },
})
module.exports = EmployeeInfo
