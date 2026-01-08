const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')
const { ClientModel } = require('./Client.model')

const ProgramModel = sequelize.define('Program', {
  uid: {
    field: 'ProgramUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'ProgramId',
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
  name: {
    field: 'Name',
    type: DataTypes.STRING(256),
    allowNull: false,
  },
  description: {
    field: 'Description',
    type: DataTypes.STRING(256),
  },
  sponser: {
    field: 'Sponsor',
    type: DataTypes.STRING(256),
  },
  programLead: {
    field: 'ProgramLead',
    type: DataTypes.STRING(256),
  },
  status: {
    field: 'Status',
    type: DataTypes.STRING(256),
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

ClientModel.hasMany(ProgramModel, { as: 'programs' })
ProgramModel.belongsTo(ClientModel, { as: 'client' })

module.exports = {
  ProgramModel,
}
