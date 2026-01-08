const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');

const ClientLabelMapping = sequelize.define('ClientLabelMap', {
  ClientLabelMapUId: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    primaryKey: true,
    allowNull: false,
    field: 'ClientLabelMapUId',
  },
  ClientLabelMap: {
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
    field: 'ClientLabelMap',
  },
  ClientUId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'ClientUId',
  },
  Field: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'Field',
  },
  LabelName: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'LabelName',
  },
  RowStatusUId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'RowStatusUId',
  },
  CorrelationUId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'CorrelationUId',
  },
  CreatedBy: {
    type: DataTypes.STRING,
    allowNull: true,
    field: 'CreatedBy',
  },
  CreatedOn: {
    type: DataTypes.DATE,
    allowNull: false,
    field: 'CreatedOn',
  },
  ModifiedBy: {
    type: DataTypes.STRING,
    field: 'ModifiedBy',
  },
  ModifiedOn: {
    type: DataTypes.DATE,
    field: 'modified_on',
  },
});

module.exports = ClientLabelMapping;
