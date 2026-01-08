const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');
const { Sequelize } = require('sequelize');

const MasterListItem = sequelize.define('MasterListItem', {
  MasterListItemUId: {
    type: Sequelize.UUID,
    // autoIncrement: true,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV4,
    field: 'MasterListItemUId',
  },
  MasterListItemId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    allowNull: false,
    field: 'MasterListItemId',
  },
  MasterListUId: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'MasterListUId',
  },
  Name: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'Name',
  },
  Description: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'Description',
  },
});
module.exports = MasterListItem;
