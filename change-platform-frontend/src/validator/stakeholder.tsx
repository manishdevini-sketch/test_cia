// zod
import { z } from 'zod';

// constants
import {
  EstNoOfEmployees,
  InfluenceImpactLevel,
  Category,
  ImpactLevel,
  EstNoOfEmp,
} from 'src/constants/stakeholder';
import { PerceptionChange } from 'src/constants/changeImpact';

// Stakeholder Insights
export const StakeholderInsightsLabelSchema = z
  .object({
    id: z.string().optional().nullable(),
    name: z.string(),
  })
  .nullable();

export const StakeholderInsightsCountSchema = z
  .object({
    count: z.number().int(),
  })
  .nullable();

const StakeholderInsightDataScheme = z.object({
  id: z.string(),
  name: z.string(),
  estimateNoOfEmployees: z.nativeEnum(EstNoOfEmp),
  influence: z.nativeEnum(InfluenceImpactLevel),
  involvement: z.nativeEnum(InfluenceImpactLevel),
  impactScore: z.number(),
  impactLevel: z.nativeEnum(ImpactLevel),
  perception: z.nativeEnum(PerceptionChange),
  totalCi: z.number(),
  totalComm: z.number(),
  mostImpactedSubCategory: z.string(),
});

export const StakeholderInsightSchema = z.array(StakeholderInsightDataScheme);

export const ProjectStakeholderInsightsSchema = z.object({
  mostImpacted: StakeholderInsightSchema.nullable().optional(),
  needsAttention: StakeholderInsightSchema.nullable().optional(),
});

export const ProgramStakeholderInsightsSchema = z.object({
  mostImpacted: StakeholderInsightSchema.nullable().optional(),
  needsAttention: StakeholderInsightSchema.nullable().optional(),
});

// Stakeholder Table
export const StakeholderTableOrgLevel1 = z.object({
  name: z.string(),
  id: z.string(),
});

export const StakeholderTableOrgLevel2 = z.object({
  name: z.string(),
  id: z.string(),
});

export const StakeholderTableOrgLevel3 = z.object({
  name: z.string(),
  id: z.string(),
});

export const StakeholderTableOrgLevel4 = z.object({
  name: z.string(),
  id: z.string(),
});

export const StakeholderTablePersona = z.object({
  id: z.string(),
  name: z.string(),
});

export const StakeholderTableLocationLvl1 = z.object({
  id: z.string(),
  name: z.string(),
});

export const StakeholderTableLocationLvl2 = z.object({
  id: z.string(),
  name: z.string(),
});

export const StakeholderTableLocationLvl3 = z.object({
  id: z.string(),
  name: z.string(),
});

export const StakeholderTableWorkstream = z.object({
  name: z.string(),
  id: z.string(),
});

export const StakeholderTableOrgLevel1Schema = z.preprocess((stakeholderTableOrgLevel1Data) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableOrgLevel1Data)) {
    // Filter out invalid projects
    return stakeholderTableOrgLevel1Data.filter((orgLevel1Data) => {
      try {
        StakeholderTableOrgLevel1.parse(orgLevel1Data);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableOrgLevel1));

export const StakeholderTableOrgLevel2Schema = z.preprocess((stakeholderTableOrgLevel2Data) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableOrgLevel2Data)) {
    // Filter out invalid projects
    return stakeholderTableOrgLevel2Data.filter((orgLevelData2) => {
      try {
        StakeholderTableOrgLevel2.parse(orgLevelData2);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableOrgLevel2));

export const StakeholderTableOrgLevel3Schema = z.preprocess((stakeholderTableOrgLevel3Data) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableOrgLevel3Data)) {
    // Filter out invalid projects
    return stakeholderTableOrgLevel3Data.filter((orgLevelData3) => {
      try {
        StakeholderTableOrgLevel3.parse(orgLevelData3);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableOrgLevel3));

export const StakeholderTablePersonaSchema = z.preprocess((stakeholderTablePersonaData) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTablePersonaData)) {
    // Filter out invalid projects
    return stakeholderTablePersonaData.filter((stakeholderPersonaData) => {
      try {
        StakeholderTablePersona.parse(stakeholderPersonaData);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTablePersona));

export const StakeholderTableLocationLvl1Schema = z.preprocess((stakeholderTableLocation1Data) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableLocation1Data)) {
    // Filter out invalid projects
    return stakeholderTableLocation1Data.filter((location1Data) => {
      try {
        StakeholderTableLocationLvl1.parse(location1Data);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableLocationLvl1));

export const StakeholderTableLocationLvl2Schema = z.preprocess((stakeholderTableLocation2Data) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableLocation2Data)) {
    // Filter out invalid projects
    return stakeholderTableLocation2Data.filter((location2Data) => {
      try {
        StakeholderTableLocationLvl2.parse(location2Data);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableLocationLvl2));

export const StakeholderTableLocationLvl3Schema = z.preprocess((stakeholderTableLocation3Data) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableLocation3Data)) {
    // Filter out invalid projects
    return stakeholderTableLocation3Data.filter((location3Data) => {
      try {
        StakeholderTableLocationLvl3.parse(location3Data);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableLocationLvl3));

export const StakeholderTableWorkstreamSchema = z.preprocess((stakeholderTableWorkstreamData) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableWorkstreamData)) {
    // Filter out invalid projects
    return stakeholderTableWorkstreamData.filter((workstreamData) => {
      try {
        StakeholderTableWorkstream.parse(workstreamData);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableWorkstream));

export const StakeholderDetailsSchema = z.object({
  level04: StakeholderTableOrgLevel4,
  level04Id: z.string().nullish(),
  noOfEmployees: z.nativeEnum(EstNoOfEmployees),
  influence: z.nativeEnum(InfluenceImpactLevel),
  involvement: z.nativeEnum(InfluenceImpactLevel),
  ciPeople: z.nativeEnum(Category).nullish(),
  ciProcess: z.nativeEnum(Category).nullish(),
  ciTechnology: z.nativeEnum(Category).nullish(),
  description: z.string(),
  motValueDrivers: z.string(),
  barriers: z.string(),
  // Arrays of nested objects, make sure they are nullable and define schemas for the nested objects
  level01: z.array(StakeholderTableOrgLevel1).nullish(),
  level02: z.array(StakeholderTableOrgLevel2).nullish(),
  level03: z.array(StakeholderTableOrgLevel3).nullish(),
  personas: StakeholderTablePersonaSchema.nullish(),
  location1: StakeholderTableLocationLvl1Schema.nullish(),
  location2: StakeholderTableLocationLvl2Schema.nullish(),
  location3: StakeholderTableLocationLvl3Schema.nullish(),
  // Other fields as defined
  link: z.string().nullish(),
  issLink: z.string().nullish(),
  zoneMap: z.string().nullish(),
  noOfLinkedCI: z.number().int().nullish(),
  noOfLinkedComms: z.number().int().nullish(),
  teamPerformance: z.string().nullish(),
  workstreams: StakeholderTableWorkstreamSchema.nullish(),
});

export const StakeholderTableSchema = z
  .object({
    level04: StakeholderTableOrgLevel4,
    noOfEmployees: z.nativeEnum(EstNoOfEmployees),
    influence: z.nativeEnum(InfluenceImpactLevel),
    involvement: z.nativeEnum(InfluenceImpactLevel),
    ciPeople: z.nativeEnum(Category).nullable(),
    ciProcess: z.nativeEnum(Category).nullable(),
    ciTechnology: z.nativeEnum(Category).nullable(),
    level01: StakeholderTableOrgLevel1Schema.nullable(),
    level02: StakeholderTableOrgLevel2Schema.nullable(),
    level03: StakeholderTableOrgLevel3Schema.nullable(),
    personas: StakeholderTablePersonaSchema.nullable(),
    description: z.string(),
    motValueDrivers: z.string(),
    barriers: z.string(),
    location1: StakeholderTableLocationLvl1Schema.nullable(),
    location2: StakeholderTableLocationLvl2Schema.nullable(),
    location3: StakeholderTableLocationLvl3Schema.nullable(),
    link: z.string().nullable(),
    zoneMap: z.string().nullable(),
    noOfLinkedCI: z.number().int().nullable(),
    noOfLinkedComms: z.number().int().nullable(),
    workstreams: StakeholderTableWorkstreamSchema.nullable(),
    teamPerformance: z.string().nullable(),
    projectId: z.string().nullable(),
    projectName: z.string().nullable(),
  })
  .transform(({ involvement, level04, level01, level02, level03, teamPerformance, ...rest }) => ({
    ...rest,
    impact: involvement,
    // extract from orgLevel4 to provide id in CellStyles
    id: level04.id,
    stakeholder: level04.name,
    orgLevel1: level01,
    orgLevel2: level02,
    orgLevel3: level03,
    teamPerformance: teamPerformance
      ? /* eslint no-unsafe-optional-chaining: "error" */
        teamPerformance?.substring(0, 1).toUpperCase() + teamPerformance?.substring(1)
      : null,
  }));

export const StakeholderTableResponseSchema = z.preprocess((stakeholderTableData) => {
  // Ensure input is an array
  if (Array.isArray(stakeholderTableData)) {
    // Filter out invalid projects
    return stakeholderTableData.filter((tableData) => {
      try {
        StakeholderTableSchema.parse(tableData);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderTableSchema));

// StakeholderPrioritization
export const StakeholderAverageCategoryByStakeholderSchema = z.object({
  peopleAvg: z.number(),
  technologyAvg: z.number(),
  processAvg: z.number(),
  personaIds: z.string().nullable(),
  personaGroup: z.string().nullable(),
});

export const StakeholderAverageCategoryByPersonaSchema = z.object({
  peopleAvg: z.number(),
  technologyAvg: z.number(),
  processAvg: z.number(),
});

export const PrioritizationGraphByStakeholderData = z
  .object({
    id: z.string(),
    name: z.string(),
    influenceLevel: z.number(),
    estimateNumberOfEmployees: z.nativeEnum(EstNoOfEmployees),
    impact: z.number(),
    averageCategoryScore: StakeholderAverageCategoryByStakeholderSchema,
  })
  .nullable();

export const DataByLevelsSchema = z.array(
  z
    .object({
      id: z.string(),
      name: z.string(),
      estimateNumberOfEmployees: z.nativeEnum(EstNoOfEmployees),
      attentionScore: z.number(),
    })
    .nullable()
);

export const PrioritizationGraphByPersonaData = z
  .object({
    id: z.string(),
    name: z.string(),
    influenceLevel: z.number(),
    impact: z.number(),
    averageCategoryScore: StakeholderAverageCategoryByPersonaSchema,
    estimateNumberOfEmployees: z.nativeEnum(EstNoOfEmployees),
  })
  .nullable();

export const PrioritizationGraphByStakeholderSchema = z.preprocess(
  (prioritizationByStakeholderData) => {
    if (Array.isArray(prioritizationByStakeholderData)) {
      return prioritizationByStakeholderData.filter((stakeholderPrioritization) => {
        try {
          PrioritizationGraphByStakeholderData.parse(stakeholderPrioritization);
          return true;
        } catch {
          return false;
        }
      });
    }
    return [];
  },
  z.array(PrioritizationGraphByStakeholderData)
);

export const PrioritizationGraphByPersonaSchema = z.preprocess((prioritizationByPersonaData) => {
  if (Array.isArray(prioritizationByPersonaData)) {
    return prioritizationByPersonaData.filter((personaPrioritization) => {
      try {
        PrioritizationGraphByPersonaData.parse(personaPrioritization);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(PrioritizationGraphByPersonaData));

export const StakeholderPrioritizationsBaseSchema = z.object({
  dataByLevel01: PrioritizationGraphByStakeholderSchema.nullable(),
  dataByLevel02: PrioritizationGraphByStakeholderSchema.nullable(),
  dataByLevel03: PrioritizationGraphByStakeholderSchema.nullable(),
  dataByLevel04: PrioritizationGraphByStakeholderSchema.nullable(),
  dataByPersona: PrioritizationGraphByPersonaSchema.nullable(),
});

export const ProjectStakeholderPrioritizationsSchema = StakeholderPrioritizationsBaseSchema.extend({
  dataByLevel04: PrioritizationGraphByStakeholderSchema,
  dataByPersona: PrioritizationGraphByPersonaSchema,
});

export const ProgramStakeholderPrioritizationsSchema = StakeholderPrioritizationsBaseSchema.extend({
  dataByLevel01: PrioritizationGraphByStakeholderSchema,
  dataByLevel02: PrioritizationGraphByPersonaSchema,
  dataByLevel03: PrioritizationGraphByPersonaSchema,
});

export const StakeholderTableObjectsSchema = z.union([
  StakeholderTableOrgLevel1,
  StakeholderTableOrgLevel2,
  StakeholderTableOrgLevel3,
  StakeholderTablePersona,
  StakeholderTableLocationLvl1,
  StakeholderTableLocationLvl2,
  StakeholderTableLocationLvl3,
  StakeholderTableWorkstream,
]);

export const RecommendationsSchema = z.object({
  dataByLevel01: DataByLevelsSchema.nullable(),
  dataByLevel02: DataByLevelsSchema.nullable(),
  dataByLevel03: DataByLevelsSchema.nullable(),
  dataByLevel04: DataByLevelsSchema.nullable(),
});

export const StakeholderValidationDeleteSchema = z.preprocess((StakeholderValidationDeleteData) => {
  if (Array.isArray(StakeholderValidationDeleteData)) {
    return StakeholderValidationDeleteData.filter((stakeholderValidationDelete) => {
      try {
        StakeholderInsightsLabelSchema.parse(stakeholderValidationDelete);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(StakeholderInsightsLabelSchema));

export const StakeholderDeleteValidationSchema = z.object({
  hasUniqueAssociation: z.boolean().nullable(),
  impactedChangeImpacts: z.array(StakeholderInsightsLabelSchema).nullable().optional(),
  impactedCommunications: z.array(StakeholderInsightsLabelSchema).nullable().optional(),
  stakeholders: z.array(StakeholderInsightsLabelSchema).nullable().optional(),
});

export const StakeholderDeleteReassignSchema = z.object({
  id: z.string().uuid().nullable(),
  name: z.string().nullable(),
});

export const StakeholderTableConfigSchema = z
  .object({
    activeColumns: z
      .array(z.object({ name: z.string(), isFreeze: z.boolean(), columnWidth: z.number() }))
      .optional()
      .nullable(),
    sortBy: z.string(),
    sortDir: z.union([z.string(), z.boolean()]),
  })
  .nullable();

export type ProjectStakeholderInsights = z.infer<typeof ProjectStakeholderInsightsSchema>;
export type ProgramStakeholderInsights = z.infer<typeof ProgramStakeholderInsightsSchema>;
export type Stakeholders = z.infer<typeof StakeholderTableResponseSchema>;
export type Stakeholder = z.infer<typeof StakeholderTableSchema>;
export type StakeholderDetails = z.infer<typeof StakeholderDetailsSchema>;
export type ProjectStakeholderPrioritization = z.infer<
  typeof ProjectStakeholderPrioritizationsSchema
>;
export type ProgramStakeholderPrioritization = z.infer<
  typeof ProgramStakeholderPrioritizationsSchema
>;
export type StakeholderTableDetailStyles = z.infer<typeof StakeholderTableObjectsSchema>;
export type PrioritizationGraphByStakeholder = z.infer<
  typeof PrioritizationGraphByStakeholderSchema
>;
export type PrioritizationGraphByPersona = z.infer<typeof PrioritizationGraphByPersonaSchema>;
export type ProgramStakeholders = z.infer<typeof StakeholderTableResponseSchema>;
export type ProgramStakeholder = z.infer<typeof StakeholderTableSchema>;
export type StakeholderDeleteValidation = z.infer<typeof StakeholderDeleteValidationSchema>;
export type StakeholderDeleteValidationData = z.infer<typeof StakeholderValidationDeleteSchema>;
export type StakeholderDeleteReassign = z.infer<typeof StakeholderDeleteReassignSchema>;
export type Recommendations = z.infer<typeof RecommendationsSchema>;
export type RecommendationsStakeholder = z.infer<typeof DataByLevelsSchema>;
export type StakeholderTableConfig = z.infer<typeof StakeholderTableConfigSchema>;
