const { DataTypes } = require('sequelize')
const Joi = require('joi')
const sequelize = require('../config/database')
const { ProjectModel } = require('./Project.model')
const { PerceptionOfChange } = require('../constants/perception-of-change.enum')
const {
  DegreeOfImpactPeople,
} = require('../constants/degree-of-impact-people.enum')
const {
  DegreeOfImpactProcess,
} = require('../constants/degree-of-impact-process.enum')
const {
  DegreeOfImpactTechnology,
} = require('../constants/degree-of-impact-technology.enum')
const { RiskLevel } = require('../constants/risk-level.enum')
const { RiskLikelihood } = require('../constants/risk-likelihood.enum')

const ChangeImpactModel = sequelize.define('ChangeImpact', {
  uid: {
    field: 'ChangeImpactUId',
    type: DataTypes.UUID,
    primaryKey: true,
    allowNull: false,
    defaultValue: sequelize.literal('newid()'),
  },
  id: {
    field: 'ChangeImpactId',
    type: DataTypes.INTEGER,
    allowNull: false,
    autoIncrement: true,
  },
  projectUId: {
    field: 'ProjectUId',
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: ProjectModel,
      key: 'ProjectUId',
    },
  },
  title: {
    field: 'Title',
    type: DataTypes.STRING(256),
    allowNull: false,
    unique: true,
  },
  summary: {
    field: 'ChangeSummary',
    type: DataTypes.STRING(),
    allowNull: false,
  },
  currentState: {
    field: 'CurrentState',
    type: DataTypes.STRING(1000),
    allowNull: false,
  },
  futureState: {
    field: 'FutureState',
    type: DataTypes.STRING(1000),
    allowNull: false,
  },
  creator: {
    field: 'Creator',
    type: DataTypes.STRING(256),
    allowNull: false,
  },
  owner: {
    field: 'Owner',
    type: DataTypes.STRING(256),
    allowNull: false,
  },
  startDate: {
    field: 'StartDate',
    type: DataTypes.DATEONLY,
    allowNull: false,
  },
  endDate: {
    field: 'EndDate',
    type: DataTypes.DATEONLY,
  },
  degreeOfImpactPeople: {
    field: 'People',
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  degreeOfImpactProcess: {
    field: 'Process',
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  degreeOfImpactTechnology: {
    field: 'Technology',
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  riskLevel: {
    field: 'RiskLevel',
    type: DataTypes.STRING(256),
  },
  riskLikelihood: {
    field: 'RiskLikelihood',
    type: DataTypes.STRING(256),
  },
  projectDependencies: {
    field: 'ProjectDependencies',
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

ProjectModel.hasMany(ChangeImpactModel, { as: 'changeImpacts' })
ChangeImpactModel.belongsTo(ProjectModel, {
  as: 'project',
  foreignKey: ChangeImpactModel.projectUId,
})

const changeImpactSchema = {
  title: Joi.string().max(240).required(),
  summary: Joi.string().max(2000).required(),
  currentState: Joi.string().max(1000).required(),
  futureState: Joi.string().max(1000).required(),
  creator: Joi.string().max(200).required(),
  owner: Joi.string().max(200),
  startDate: Joi.date().iso().required(),
  endDate: Joi.date()
    .iso()
    .when('startDate', {
      is: Joi.exist(),
      then: Joi.date().iso().greater(Joi.ref('startDate')),
    }),
  stakeholders: Joi.array()
    .items({
      stakeholderUId: Joi.string().guid().required(),
      perceptionOfChange: Joi.valid(
        ...Object.values(PerceptionOfChange)
      ).required(),
    })
    .required(),
  degreeOfImpactPeople: Joi.valid(
    ...Object.values(DegreeOfImpactPeople)
  ).required(),
  degreeOfImpactProcess: Joi.valid(
    ...Object.values(DegreeOfImpactProcess)
  ).required(),
  degreeOfImpactTechnology: Joi.valid(
    ...Object.values(DegreeOfImpactTechnology)
  ).required(),
  riskLevel: Joi.valid(...Object.values(RiskLevel)),
  riskLikelihood: Joi.valid(...Object.values(RiskLikelihood)),
  locations: Joi.object({
    location1: Joi.string().guid(),
    location2: Joi.string().guid(),
    location3: Joi.string().guid(),
  }),
  workstreams: Joi.array().items(Joi.string().guid()),
  projectDependencies: Joi.array().items(Joi.string().guid()),
}

const createChangeImpactSchema = Joi.object(changeImpactSchema)
const bulkCreateChangeImpactSchema = Joi.array().items(changeImpactSchema)
const updateChangeImpactSchema = createChangeImpactSchema.fork(
  Object.keys(changeImpactSchema),
  (schema) => schema.optional()
)

module.exports = {
  ChangeImpactModel,
  createChangeImpactSchema,
  bulkCreateChangeImpactSchema,
  updateChangeImpactSchema,
}
