const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const CommunicationStakeholderMap = sequelize.define(
  'communication_stakeholder_map',
  {
    // Model attributes are defined here
    CommunicationStakeholderMapId: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
      field: 'communication_stakeholder_map_id',
    },
    CommunicationID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'communication_id',
    },
    StakeholderID: {
      type: DataTypes.INTEGER,
      allowNull: false,
      field: 'stakeholder_id',
    },
  }
)

module.exports = CommunicationStakeholderMap
