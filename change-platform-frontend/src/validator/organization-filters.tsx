import { z } from 'zod';

const OrganizationStakeholderOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
  level: z.number(),
});

const OrganizationLocationOptionSchema = z.object({
  id: z.string(),
  level: z.number(),
  name: z.string(),
});

const OrganizationBusinessProcessOptionSchema = z.object({
  id: z.string(),
  level: z.number(),
  name: z.string(),
});

const OrganizationWorkstreamsOptionSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const OrganizationYearOptionSchema = z.object({ years: z.number() });

const OrganizationSHGMappingSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    locations: z.array(OrganizationLocationOptionSchema).nullable(),
    workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
    businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
  })
  .transform(({ businessProcessHierarchy, ...rest }) => ({
    bph: businessProcessHierarchy,
    ...rest,
  }));

export const OrganizationOptionsSchema = z
  .object({
    levels: z.array(OrganizationStakeholderOptionSchema).nullable(),
    locations: z.array(OrganizationLocationOptionSchema).nullable(),
    businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
    workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
    level04Mapping: z.array(OrganizationSHGMappingSchema).nullable(),
    associateCommunicationYear: z.array(z.number()).nullable().optional(),
  })
  .transform(
    ({
      levels,
      businessProcessHierarchy,
      level04Mapping,
      associateCommunicationYear,
      ...rest
    }) => ({
      stakeholders: levels,
      bph: businessProcessHierarchy,
      shgMapping: level04Mapping,
      years: associateCommunicationYear ?? null,
      ...rest,
    })
  )
  .nullable();

export const OrganizationOptionsDataSchema = z.object({
  levels: z.array(OrganizationStakeholderOptionSchema).nullable(),
  locations: z.array(OrganizationLocationOptionSchema).nullable(),
  businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
  workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
  level04Mapping: z.array(OrganizationSHGMappingSchema).nullable(),
  associateCommunicationYear: z.array(z.number()).nullable().optional(),
});

export const OrganizationOptionsNewSchema = z
  .object({
    levels: z.array(OrganizationStakeholderOptionSchema).nullable(),
    locations: z.array(OrganizationLocationOptionSchema).nullable(),
    businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
    workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
    associateCommunicationYear: z.array(z.number()).nullable().optional(),
  })
  .transform(({ levels, businessProcessHierarchy, associateCommunicationYear, ...rest }) => ({
    stakeholders: levels,
    bph: businessProcessHierarchy,
    years: associateCommunicationYear ?? null,
    ...rest,
  }))
  .nullable();

export const OrganizationOptionsNewDataSchema = z.object({
  levels: z.array(OrganizationStakeholderOptionSchema).nullable(),
  locations: z.array(OrganizationLocationOptionSchema).nullable(),
  businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
  workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
  associateCommunicationYear: z.array(z.number()).nullable().optional(),
});

export const OrganizationOptionSchema = z
  .object({
    allMasterData: z.object({
      level: z.array(OrganizationStakeholderOptionSchema).nullable(),
      businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
      locations: z.array(OrganizationLocationOptionSchema).nullable(),
      workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
    }),
    workstreamJSON: z
      .array(
        z.object({
          Level04uid: z.string(),
          l04Name: z.string(),
          projectworkstreammapuid: z.string(),
          WorkStreamName: z.string(),
        })
      )
      .nullable(),
    bphJSON: z
      .array(
        z.object({
          Level04uid: z.string(),
          l04Name: z.string(),
          bphId: z.string(),
          bphName: z.string(),
          bphLevel: z.number(),
          clientuid: z.string(),
        })
      )
      .nullable(),
    locationJSON: z
      .array(
        z.object({
          Level04uid: z.string().optional().nullable(),
          Location1UId: z.string(),
          Location2UId: z.string().optional().nullable(),
          Location3UId: z.string().optional().nullable(),
        })
      )
      .nullable(),
  })
  .transform(({ allMasterData, workstreamJSON, bphJSON, locationJSON }) => ({
    stakeholders: allMasterData.level,
    bph: allMasterData.businessProcessHierarchy,
    locations: allMasterData.locations,
    workstreams: allMasterData.workstreams,
    workstreamMapping: workstreamJSON,
    bphMapping: bphJSON,
    locationMapping: locationJSON,
  }))
  .nullable();

export const OrganizationOptionDataSchema = z
  .object({
    allMasterData: z.object({
      level: z.array(OrganizationStakeholderOptionSchema).nullable(),
      businessProcessHierarchy: z.array(OrganizationBusinessProcessOptionSchema).nullable(),
      locations: z.array(OrganizationLocationOptionSchema).nullable(),
      workstreams: z.array(OrganizationWorkstreamsOptionSchema).nullable(),
    }),
    workstreamJSON: z
      .array(
        z.object({
          Level04uid: z.string(),
          l04Name: z.string(),
          projectworkstreammapuid: z.string(),
          WorkStreamName: z.string(),
        })
      )
      .nullable(),
    bphJSON: z
      .array(
        z.object({
          Level04uid: z.string(),
          l04Name: z.string(),
          bphId: z.string(),
          bphName: z.string(),
          bphLevel: z.number(),
          clientuid: z.string(),
        })
      )
      .nullable(),
    locationJSON: z
      .array(
        z.object({
          Level04uid: z.string(),
          Location1UId: z.string().optional(),
          Location2UId: z.string().optional(),
          Location3UId: z.string(),
        })
      )
      .nullable(),
  })
  .nullable();

export type OrganizationOptionsData = z.infer<typeof OrganizationOptionsDataSchema>;
export type OrganizationOptionsNewData = z.infer<typeof OrganizationOptionsNewDataSchema>;
export type OrganizationOptionData = z.infer<typeof OrganizationOptionDataSchema>;
export type OrganizationOptions = z.infer<typeof OrganizationOptionsSchema>;
export type OrganizationOptionsNew = z.infer<typeof OrganizationOptionsNewSchema>;
export type OrganizationOption = z.infer<typeof OrganizationOptionSchema>;
export type OrganizationStakeholderOption = z.infer<typeof OrganizationStakeholderOptionSchema>;
export type OrganizationLocationOption = z.infer<typeof OrganizationLocationOptionSchema>;
export type OrganizationBusinessProcessOption = z.infer<
  typeof OrganizationBusinessProcessOptionSchema
>;
export type OrganizationWorkstreamsOption = z.infer<typeof OrganizationWorkstreamsOptionSchema>;
export type OrganizationSHGMapping = z.infer<typeof OrganizationSHGMappingSchema>;
export type OrganizationYearOption = z.infer<typeof OrganizationYearOptionSchema>;
