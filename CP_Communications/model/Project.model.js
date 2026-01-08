const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const ProjectModel = sequelize.define('Project', {
  ProjectUId: {
    type: Sequelize.UUID,
    primaryKey: true,
    defaultValue: Sequelize.UUIDV4,
    field: 'ProjectUId',
  },
  ProjectId: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    allowNull: false,
    field: 'ProjectId',
  },
  ProgramUId: {
    type: Sequelize.UUID,
    defaultValue: Sequelize.UUIDV4,
    allowNull: false,
    field: 'MasterListUId',
  },
  Name: {
    type: DataTypes.STRING,
    allowNull: false,
    field: 'Name',
  },
});
module.exports = { ProjectModel };
