const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const EmployeeStakeholderGroupMap = sequelize.define(
  'employee_stakeholder_group_map',
  {
    // Model attributes are defined here
    EmployeeID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      field: 'employee_id',
    },
    StakeholderID: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      allowNull: false,
      field: 'stakeholder_id',
    },
  }
)

module.exports = EmployeeStakeholderGroupMap
