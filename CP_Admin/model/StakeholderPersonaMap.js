const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const StakeholderPersonaMap = sequelize.define('stakeholder_persona_map', {
  // Model attributes are defined here
  PersonaID: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
    field: 'persona_id',
  },
  PersonaName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'persona_name',
  },
  StakeholderId: {
    type: DataTypes.INTEGER,
    allowNull: false,
    field: 'stakeholder_id',
  },
})

module.exports = StakeholderPersonaMap
