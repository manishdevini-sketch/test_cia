/* eslint-disable no-console */
import { z } from 'zod';

// constant
import {
  DegreeImpactPeople,
  DegreeImpactProcess,
  DegreeImpactTech,
  ImpactLevel,
  PerceptionChange,
  RiskLevel as RiskLevelEnum,
  RiskLikelihood as RiskLikelihoodEnum,
  RiskScore,
  SubcategoriesEnum,
} from 'src/constants/changeImpact';
import { EstNoOfEmployees } from 'src/constants/commonValues';

// utils
import { formatDateWithMilliseconds } from 'src/utils/formatTime';
import { getSortedAssignedInterventions } from 'src/utils/customTableUtils';

export const ProgramProjectInsightLabelSchema = z
  .object({
    id: z.string().optional().nullable(),
    name: z.string().nullable(),
    count: z.number().optional().nullable(),
    projectId: z.string().optional().nullable(),
  })
  .nullable();

//
export const ProgramProjectInsightLabelSchemas = z
  .object({
    id: z.string().optional().nullable(),
    name: z.string().nullable(),
  })
  .nullable();

export const ProgramProjectInsightLabelSchemass = z
  .object({
    // id: z.string().optional().nullable(),
    // name: z.string().nullable(),
    id: z.string().optional().nullable(),
    name: z.string().optional().nullable(),
    projectId: z.string().optional().nullable(),
    impactScore: z.number().optional().nullable(),
    impactCategory: z.string().optional().nullable(),
    finalScore: z.number().optional().nullable(),
    riskScore: z.number().optional().nullable(),
    riskCategory: z.string().optional().nullable(),
    impactStakeholderGroups: z.number().optional().nullable(),
    estimatedNoOfEmployees: z.string().optional().nullable(),
    plannedCommunicationCount: z.number().optional().nullable(),
    assignedInterventionsCount: z.number().optional().nullable(),
    mostImpactedSubCategory: z.string().optional().nullable(),
  })
  .nullable();

export const ProgramProjectInsightLabelSchemasss = z
  .object({
    name: z.string().nullable(),
    count: z.number().optional().nullable(),
  })
  .nullable();

// Project Level Insights
export const CIProgramProjectInsightSchema = z
  .object({
    mostImpactedLevel04Data: ProgramProjectInsightLabelSchema,
    highestCICurrMonth: ProgramProjectInsightLabelSchema,
    mostImpactedCategoryCurrMonth: ProgramProjectInsightLabelSchema,
  })
  .nullable();

// Program Level Insights
export const CIProgramInsightSchema = z
  .object({
    mostImpactedLevel03Data: ProgramProjectInsightLabelSchema,
    highestCICurrMonth: ProgramProjectInsightLabelSchema,
    mostImpactedCategoryCurrMonth: ProgramProjectInsightLabelSchema,
  })
  .nullable();

// program level,
export const CIProgramInsightSchemas = z
  .object({
    mostImpactedLevel03Data: ProgramProjectInsightLabelSchemas.nullable(),
    highestCICurrMonth: z.array(ProgramProjectInsightLabelSchemass).nullable(),
    mostImpactedCategoryCurrMonth: ProgramProjectInsightLabelSchemasss.nullable(),
  })
  .nullable();

// project level insight card CI
export const CIProgramProjectInsightSchemas = z
  .object({
    mostImpactedLevel04Data: ProgramProjectInsightLabelSchemas.nullable(),
    highestCICurrMonth: z.array(ProgramProjectInsightLabelSchemass).nullable(),
    mostImpactedCategoryCurrMonth: ProgramProjectInsightLabelSchemasss.nullable(),
  })
  .nullable();

// project
export const CIProjectInsightSchemas = z
  .object({
    mostImpactedLevel03Data: ProgramProjectInsightLabelSchemas.nullable(),
    highestCICurrMonth: z.array(ProgramProjectInsightLabelSchemass).nullable(),
    mostImpactedCategoryCurrMonth: ProgramProjectInsightLabelSchemasss.nullable(),
  })
  .nullable();

export const CISummaryDataSchema = z.object({
  label: z.string(),
  count: z.number(),
  averageScore: z.number(),
  impactLevel: z.nativeEnum(ImpactLevel),
  percentage: z.number(),
});

export const CISummaryCountSchema = z.object({
  totalCICount: z.number(),
});

export const CISummaryLabelCountSchema = CISummaryDataSchema.or(CISummaryCountSchema);

const NoteSchema = z.object({
  id: z.number(),
  noteId: z.string(),
  noteText: z.string().nullable(),
  noteCreatedAt: z.string(),
  noteAuthorName: z.string(),
  noteEmojiReaction: z.string(),
  comments: z.array(z.object({})).nullable(),
});

const ModificationHistorySchema = z.object({
  id: z.number(),
  modificationId: z.string(),
  modificationText: z.string().nullable(),
  modificationCreatedAt: z.string(),
  modificationAuthorName: z.string(),
  modificationEmojiReaction: z.string(),
  comments: z.array(z.object({})).nullable(),
});

const LevelSchema = z
  .object({
    id: z.string().nullable(),
    name: z.string().nullable(),
  })
  .nullable();

const CINotesSchema = z
  .object({
    notes: z.string().nullable().optional(),
    modifiedBy: z.string().nullable().optional(),
    modifiedOn: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

const CIPeopleSchema = z
  .object({
    cultureAndBehavior: z.string().nullable().optional(),
    employeeExperience: z.string().nullable().optional(),
    IDE: z.string().nullable().optional(),
    leadership: z.string().nullable().optional(),
    learningOrSkilling: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

const CIProcessSchema = z
  .object({
    governance: z.string().nullable().optional(),
    opModel: z.string().nullable().optional(),
    orgDesign: z.string().nullable().optional(),
    processAndProcedures: z.string().nullable().optional(),
    rolesAndResponsibilities: z.string().nullable().optional(),
    sustainability: z.string().nullable().optional(),
    waysOfWorking: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

const CITechnologySchema = z
  .object({
    dataAndAnalytics: z.string().nullable().optional(),
    insightsAndReporting: z.string().nullable().optional(),
    security: z.string().nullable().optional(),
    systemsAndPlatforms: z.string().nullable().optional(),
    toolsAndTemplates: z.string().nullable().optional(),
  })
  .nullable()
  .optional();

const SubcategoriesEnumSchema = z.nativeEnum(SubcategoriesEnum);

const ChangeImpactTableDataSchema = z
  .object({
    id: z.string(),
    changeimpactId: z.string(),
    title: z.string(),
    startDate: z.string(),
    level04Groups: z.array(z.string().nullable()),
    numStakeholders: z.nativeEnum(EstNoOfEmployees).nullish(),
    numCommsPlanned: z.number().nullable(),
    workstreams: z.string().nullable(),
    perceptionOfChangePositive: z.array(z.string()).nullable(),
    perceptionOfChangeNegative: z.array(z.string()).nullable(),
    perceptionOfChangeNeutral: z.array(z.string()).nullable(),
    perceptionOfChangeTbd: z.array(z.string()).nullable(),
    location1: z.string().nullable(),
    location2: z.string().nullable(),
    location3: z.string().nullable(),
    riskScore: z.nativeEnum(RiskScore).nullable(),
    summary: z.string(),
    currentState: z.string(),
    futureState: z.string(),
    owner: z.string(),
    riskLevel: z.nativeEnum(RiskLevelEnum),
    riskLikelihood: z.nativeEnum(RiskLikelihoodEnum),
    endDate: z.string().nullable(),
    projectDependencies: z.string().nullable(),
    degreeOfImpactPeople: z.nativeEnum(DegreeImpactPeople),
    degreeOfImpactProcess: z.nativeEnum(DegreeImpactProcess),
    degreeOfImpactTechnology: z.nativeEnum(DegreeImpactTech),
    creator: z.string().nullable().optional(),
    level01: z.array(LevelSchema).nullable(),
    level02: z.array(LevelSchema).nullable(),
    level03: z.array(LevelSchema).nullable(),
    projectId: z.string(),
    projectName: z.string(),
    notes: CINotesSchema,
    modificationHistory: z.array(ModificationHistorySchema).nullable(),
    perceptionChange: z.nativeEnum(PerceptionChange),
    businessProcessLevel1: z.string().nullable(),
    businessProcessLevel2: z.string().nullable(),
    businessProcessLevel3: z.string().nullable(),
    assignedInterventions: z.array(z.string()).nullable(),
    changeImpactStatus: z.string().optional().nullable(),
    changeImpactState: z.string().optional().nullable(),
    CultureBehavior: SubcategoriesEnumSchema.nullable(),
    EmployeeExperience: SubcategoriesEnumSchema.nullable(),
    InclusioAndDiversity: SubcategoriesEnumSchema.nullable(),
    Leadership: SubcategoriesEnumSchema.nullable(),
    LearningSkilling: SubcategoriesEnumSchema.nullable(),
    Governance: SubcategoriesEnumSchema.nullable(),
    OperationalModel: SubcategoriesEnumSchema.nullable(),
    OrgDesign: SubcategoriesEnumSchema.nullable(),
    ProcessProcedures: SubcategoriesEnumSchema.nullable(),
    RolesResponsibilities: SubcategoriesEnumSchema.nullable(),
    Sustainability: SubcategoriesEnumSchema.nullable(),
    WaysOfWorking: SubcategoriesEnumSchema.nullable(),
    DataAnalytics: SubcategoriesEnumSchema.nullable(),
    InsightsReporting: SubcategoriesEnumSchema.nullable(),
    Security: SubcategoriesEnumSchema.nullable(),
    SystemPlatform: SubcategoriesEnumSchema.nullable(),
    ToolsTemplate: SubcategoriesEnumSchema.nullable(),
    PersonaName: z.string().nullable(),
  })
  .transform(
    ({
      level04Groups,
      projectDependencies,
      location1,
      location2,
      location3,
      workstreams,
      businessProcessLevel1,
      businessProcessLevel2,
      businessProcessLevel3,
      assignedInterventions,
      ...rest
    }) => ({
      stakeholderGroups: level04Groups,
      projectDependencies: projectDependencies ? projectDependencies.split('; ') : null,
      businessProcessLevel1: businessProcessLevel1 ? businessProcessLevel1.split('|') : null,
      businessProcessLevel2: businessProcessLevel2 ? businessProcessLevel2.split('|') : null,
      businessProcessLevel3: businessProcessLevel3 ? businessProcessLevel3.split('|') : null,
      location1: location1 ? location1.split('|') : null,
      location2: location2 ? location2.split('|') : null,
      location3: location3 ? location3.split('|') : null,
      workstreams: workstreams ? workstreams.split('|') : null,
      assignedInterventions: assignedInterventions
        ? getSortedAssignedInterventions(assignedInterventions)
        : [],
      ...rest,
    })
  );

export const CIDownloadSchema = z
  .object({
    ChangeImpactID: z.string(),
    Title: z.string(),
    StartDate: z.string(),
    Level04: z.string(),
    Notes: z.string().nullable(),
    Location1: z.string().nullable(),
    Location2: z.string().nullable(),
    location3: z.string().nullable(),
    Workstreams: z.string().nullable(),
    PerceptionofChangePositive: z.string().nullable(),
    PerceptionofChangeNegative: z.string().nullable(),
    PerceptionofChangeNeutral: z.string().nullable(),
    PerceptionofChangeTBD: z.string().nullable(),
    ChangeSummary: z.string(),
    CurrentState: z.string(),
    FutureState: z.string(),
    Owner: z.string(),
    RiskLevel: z.string(),
    RiskLikelihood: z.string(),
    EndDate: z.string().nullable(),
    ProjectDependencies: z.string().nullable(),
    DegreeofImpactPeople: z.string(),
    DegreeofImpactProcess: z.string(),
    DegreeofImpactTechnology: z.string(),
    assignedInterventions: z.array(z.string()).nullable(),
    changeImpactStatus: z.string(),
    changeImpactState: z.string(),
  })
  .transform(
    ({
      ChangeImpactID,
      Title,
      StartDate,
      Level04,
      Notes,
      Location1,
      Location2,
      Workstreams,
      PerceptionofChangePositive,
      PerceptionofChangeNegative,
      PerceptionofChangeNeutral,
      PerceptionofChangeTBD,
      ChangeSummary,
      CurrentState,
      FutureState,
      Owner,
      RiskLevel,
      RiskLikelihood,
      EndDate,
      ProjectDependencies,
      DegreeofImpactPeople,
      DegreeofImpactProcess,
      DegreeofImpactTechnology,
      assignedInterventions,
      changeImpactStatus,
      changeImpactState,
    }) => ({
      changeImpactId: ChangeImpactID,
      title: Title,
      startDate: StartDate,
      level04: Level04,
      notes: Notes,
      location1: Location1,
      location2: Location2,
      workstreams: Workstreams,
      perceptionOfChangePositive: PerceptionofChangePositive,
      perceptionOfChangeNegative: PerceptionofChangeNegative,
      perceptionOfChangeNeutral: PerceptionofChangeNeutral,
      perceptionOfChangeTBD: PerceptionofChangeTBD,
      changeSummary: ChangeSummary,
      currentState: CurrentState,
      futureState: FutureState,
      owner: Owner,
      riskLevel: RiskLevel,
      riskLikelihood: RiskLikelihood,
      endDate: EndDate,
      projectDependencies: ProjectDependencies,
      degreeOfImpactPeople: DegreeofImpactPeople,
      degreeOfImpactProcess: DegreeofImpactProcess,
      degreeOfImpactTechnology: DegreeofImpactTechnology,
      assignedInterventions,
      changeImpactStatus,
      changeImpactState,
    })
  );

export const CIBatchDeleteSchema = z.object({
  changeImpactUId: z.array(z.string()),
});

export const PerceptionDetails = z.object({
  name: z.string(),
  id: z.string(),
  negativeCount: z.number(),
  neutralCount: z.number(),
  positiveCount: z.number(),
});

export const ProjectCISummarySchema = z.preprocess((ciSummary) => {
  if (Array.isArray(ciSummary)) {
    return ciSummary.filter((summary) => {
      try {
        CISummaryLabelCountSchema.parse(summary);
        return true;
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(CISummaryLabelCountSchema));

export const ProgramCISummarySchema = ProjectCISummarySchema;

const CITablePaginationSchema = z.object({
  totalRecords: z.number(),
  currentPage: z.number(),
  pageSize: z.number(),
});

export const ChangeImpactsTableSchema = z.preprocess((ciTableData) => {
  if (Array.isArray(ciTableData)) {
    return ciTableData.filter((tableData) => {
      try {
        ChangeImpactTableDataSchema.parse(tableData);
        return true;
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(ChangeImpactTableDataSchema).nullish());

export const CIPerception = z.preprocess((ciPerception) => {
  if (Array.isArray(ciPerception)) {
    return ciPerception.filter((perception) => {
      try {
        CIPerception.parse(perception);
        return true;
      } catch (error) {
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(PerceptionDetails));

export const CIStakeholderGroupApiBaseSchema = z.object({
  level1: CIPerception.nullable(),
  level2: CIPerception.nullable(),
  level3: CIPerception.nullable(),
  level4: CIPerception.nullable(),
});

// Project Level Schema
export const ProjectCIStakeholderGroupSchema = CIStakeholderGroupApiBaseSchema.extend({
  level4: CIPerception,
});

const CIStakeholderGroupL4Schema = z
  .array(
    z.object({
      id: z.string(),
      perceptionOfChange: z.string().nullable(),
      personaIds: z.array(z.string()).nullable(),
    })
  )
  .nullable();

const AssignedInterventionSchema = z
  .array(z.object({ interventionUId: z.string(), Name: z.string() }))
  .min(0);

export const CIDetailApiSchema = z
  .object({
    id: z.string().nullable(),
    changeimpactId: z.string().nullable(),
    title: z.string().nullable(),
    description: z.string().nullable().optional(),
    summary: z.string().nullable(),
    currentState: z.string().nullable(),
    futureState: z.string().nullable(),
    startDate: z.string().transform(formatDateWithMilliseconds).nullable(),
    endDate: z.string().transform(formatDateWithMilliseconds).nullable(),
    creator: z.string().nullable(),
    owner: z.array(z.string()),
    degreeOfImpactPeople: z.string().nullable(),
    degreeOfImpactProcess: z.string().nullable(),
    degreeOfImpactTechnology: z.string().nullable(),
    riskLevel: z.string().nullable(),
    riskLikelihood: z.string().nullable(),
    projectDependencies: z.string().nullish(),
    level04: CIStakeholderGroupL4Schema,
    location1Ids: z.array(z.string()).nullable(),
    location2Ids: z.array(z.string()).nullable(),
    location3Ids: z.array(z.string()).nullable(),
    businessProcessLevel1Ids: z.array(z.string()).nullable(),
    businessProcessLevel2Ids: z.array(z.string()).nullable(),
    businessProcessLevel3Ids: z.array(z.string()).nullable(),
    assignedInterventions: z.array(z.string()).nullable().optional(),
    changeImpactStatus: z.string().nullable().optional(),
    changeImpactState: z.string().nullable().optional(),
    workstreamIds: z.array(z.string()).nullable(),
    notes: CINotesSchema,
    people: CIPeopleSchema,
    process: CIProcessSchema,
    technology: CITechnologySchema,
    assignedIntervention: AssignedInterventionSchema,
    AIGeneratedFields: z.array(z.string()).nullable(),
  })
  .transform(({ projectDependencies, owner, assignedIntervention, ...rest }) => ({
    projectDependencyIds: projectDependencies ? projectDependencies.split('; ') : null,
    owner: owner ? owner.join('|') : null,
    interventions: assignedIntervention.map(({ Name }) => Name),
    ...rest,
  }));

const CIListSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const StakeholderDetailsSchema = z.object({
  id: z.string(),
  name: z.string(),
  impactScoreScale: z.string().nullable(),
  impactScore: z.number().nullable(),
  ciCount: z.number(),
  perception: z.string().nullable(),
});

const CategorySchema = z.object({
  impactedCICount: z.number(),
  percentage: z.number(),
  score: z.number().nullable(),
  scale: z.string().nullable(),
  ciList: z.array(CIListSchema).nullable(),
  stakeholderDetails: z.array(StakeholderDetailsSchema).nullable(),
});

const PeopleCategorySchema = CategorySchema.extend({
  cultureBehaviorChange: CategorySchema.nullable(),
  employeeExperience: CategorySchema.nullable(),
  ide: CategorySchema.nullable(),
  leadership: CategorySchema.nullable(),
  learningSkilling: CategorySchema.nullable(),
});

const ProcessCategorySchema = CategorySchema.extend({
  governance: CategorySchema.nullable(),
  opModel: CategorySchema.nullable(),
  orgDesign: CategorySchema.nullable(),
  processProcedure: CategorySchema.nullable(),
  rolesResponsibilities: CategorySchema.nullable(),
  sustainability: CategorySchema.nullable(),
  workingWays: CategorySchema.nullable(),
});

const TechnologyCategorySchema = CategorySchema.extend({
  dataAnalytics: CategorySchema.nullable(),
  insightsReporting: CategorySchema.nullable(),
  security: CategorySchema.nullable(),
  systemPlatform: CategorySchema.nullable(),
  toolsTemplate: CategorySchema.nullable(),
});

const CategoryDetailsSchema = z.object({
  people: PeopleCategorySchema,
  process: ProcessCategorySchema,
  technology: TechnologyCategorySchema,
  totalCICount: z.number(),
});

const SubcategoriesSchema = z.record(z.number());

const OrganizationSchema = z.object({
  l1Id: z.string(),
  l1name: z.string(),
  cicount: z.number(),
  commscount: z.number(),
  perception: z.string(),
  employees: z.number(),
  totalavg: z.number(),
  peopleavg: z.number(),
  processavg: z.number(),
  technologyavg: z.number(),
  peoplesubcategories: SubcategoriesSchema,
  processsubcategories: SubcategoriesSchema,
  technologysubcategories: SubcategoriesSchema,
});

const PersonaSchema = z.object({
  personaID: z.string(),
  PersonaName: z.string(),
  cicount: z.number(),
  totalavg: z.number(),
  peopleavg: z.number(),
  processavg: z.number(),
  technologyavg: z.number(),
  peoplesubcategories: SubcategoriesSchema,
  processsubcategories: SubcategoriesSchema,
  technologysubcategories: SubcategoriesSchema,
  sgdetails: z.array(
    z.object({
      SGUID: z.string(),
      SGname: z.string(),
      impactlevel: z.string(),
      impact: z.number(),
      perception: z.string(),
      cicount: z.number(),
    })
  ),
});

const NewApiResponseSchema = z.object({
  category: CategoryDetailsSchema,
  Organization: z.object({
    L1: z.array(OrganizationSchema),
    L2: z.array(OrganizationSchema),
    L3: z.array(OrganizationSchema),
    L4: z.array(OrganizationSchema).optional().nullable(),
  }),
  Personas: z.array(PersonaSchema),
  filteredCIs: z.array(z.string()).nullable(),
  filteredSGName: z.array(z.string()).nullable(),
});

const CIPersonaRes = z.object({
  ciCount: z.number(),
  commsCount: z.number(),
  impact: z.number(),
  name: z.string(),
  perceptionOfChange: z.string(),
  id: z.string(),
  projectId: z.string(),
  employees: z.string(),
  peopleaverage: z.number(),
  processaverage: z.number(),
  technologyaverage: z.number(),
});

export const CITableConfigSchema = z
  .object({
    activeColumns: z
      .array(z.object({ name: z.string(), isFreeze: z.boolean(), columnWidth: z.number() }))
      .optional()
      .nullable(),
    sortBy: z.string(),
    sortDir: z.union([z.string(), z.boolean()]),
  })
  .nullable();

export type CIDetail = z.infer<typeof CIDetailApiSchema>;
export type ChangeImpactTablePagination = z.infer<typeof CITablePaginationSchema>;
export type ChangeImpactTableData = z.infer<typeof ChangeImpactTableDataSchema>;
export type ProjectCITable = z.infer<typeof ChangeImpactsTableSchema>;
export type CIBatchDelete = z.infer<typeof CIBatchDeleteSchema>;
export type ProjectCIStakeholderGroupPerception = z.infer<typeof ProjectCIStakeholderGroupSchema>;
export type ProgramCIStakeholderGroupPerception = z.infer<typeof CIStakeholderGroupApiBaseSchema>;
export type Note = z.infer<typeof NoteSchema>;
export type CIProgramProjectInsights = z.infer<typeof CIProgramProjectInsightSchema>;
export type CIProgramInsights = z.infer<typeof CIProgramInsightSchema>;
export type ProjectCISummary = z.infer<typeof NewApiResponseSchema>;
export type CIPerceptionDetails = z.infer<typeof PerceptionDetails>;
export type ProgramCISummary = z.infer<typeof NewApiResponseSchema>;
export type ProgramCITable = z.infer<typeof ChangeImpactsTableSchema>;
export type ProgramChangeImpactTableData = z.infer<typeof ChangeImpactTableDataSchema>;
export type ChangeImpactTableLevelDetailStyle = z.infer<typeof LevelSchema>;
export type CIPersonaResponse = z.infer<typeof CIPersonaRes>;
export type CITableConfig = z.infer<typeof CITableConfigSchema>;
export type CIInsightCard = z.infer<typeof CIProgramInsightSchemas>;
export type CIProjectInsightCards = z.infer<typeof CIProgramProjectInsightSchemas>;
