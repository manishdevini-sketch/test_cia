const { DataTypes } = require('sequelize')
const sequelize = require('../config/database')

const ChangeImpact = sequelize.define(
  'ChangeImpact',
  {
    // Model attributes are defined here
    ChangeImpactUId: {
      type: DataTypes.UUID,
      autoIncrement: true,
      primaryKey: true,
    },
    ChangeImpactId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    Title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ChangeSummary: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    CurrentState: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    FutureState: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    Owner: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    People: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    EmployeeExperience: {
      type: DataTypes.INTEGER,
    },
    Leadership: {
      type: DataTypes.INTEGER,
    },
    CultureAndBehavior: {
      type: DataTypes.INTEGER,
    },
    LearningOrSkilling: {
      type: DataTypes.INTEGER,
    },
    IDE: {
      type: DataTypes.INTEGER,
    },
    Technology: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    DataAndAnalytics: {
      type: DataTypes.INTEGER,
    },
    InsightsAndReporting: {
      type: DataTypes.INTEGER,
    },
    Security: {
      type: DataTypes.INTEGER,
    },
    SystemsAndPlatforms: {
      type: DataTypes.INTEGER,
    },
    ToolsAndTemplates: {
      type: DataTypes.INTEGER,
    },
    Process: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    OpModel: {
      type: DataTypes.INTEGER,
    },
    ProcessAndProcedures: {
      type: DataTypes.INTEGER,
    },
    OrgDesign: {
      type: DataTypes.INTEGER,
    },
    RolesAndResponsibilities: {
      type: DataTypes.INTEGER,
    },
    WaysOfWorking: {
      type: DataTypes.INTEGER,
    },
    Governance: {
      type: DataTypes.INTEGER,
    },
    Sustainability: {
      type: DataTypes.INTEGER,
    },
    StartDate: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    EndDate: {
      type: DataTypes.DATE,
    },
    RiskLevel: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    RiskLikelihood: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    ProjectUId: {
      type: DataTypes.UUID,
    },
    ProjectDependencies: {
      type: DataTypes.STRING,
    },
    Notes: {
      type: DataTypes.STRING,
    },
    DraftStatus: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    RowStatusUId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    CorrelationUId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    CreatedBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    ModifiedBy: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    CreatedOn: {
      type: DataTypes.DATE,
      allowNull: false,
    },
    ModifiedOn: {
      type: DataTypes.DATE,
      allowNull: false,
    },
  },
  {
    freezeTableName: true,
  }
)

module.exports = ChangeImpact
