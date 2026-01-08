import { z } from 'zod';

const ArrayItemSchema = z.object({
  id: z.string(),
  name: z.string(),
});

const ChangeImpactItemSchema = ArrayItemSchema.extend({
  status: z.string(),
});

const PersonasSchema = z
  .object({
    id: z.string(),
    name: z.string(),
  })
  .transform(({ id, ...rest }) => ({
    personaId: id,
    ...rest,
  }));

const OrgLevel4Schema = ArrayItemSchema.extend({
  personas: z.array(PersonasSchema).nullable(),
});

const BusinessProcessHierarchySchema2 = z
  .object({
    id: z.string(),
    name: z.string(),
    businessProcessHierarchy3: z.array(ArrayItemSchema).nullable(),
  })
  .transform(({ businessProcessHierarchy3, ...rest }) => ({
    bph3: businessProcessHierarchy3,
    ...rest,
  }));

const BusinessProcessHierarchySchema = z
  .object({
    id: z.string(),
    name: z.string(),
    businessProcessHierarchy2: z.array(BusinessProcessHierarchySchema2).nullable(),
  })
  .transform(({ businessProcessHierarchy2, ...rest }) => ({
    bph2: businessProcessHierarchy2,
    ...rest,
  }));

const LocationLevel2Schema = z
  .object({
    id: z.string(),
    name: z.string(),
    location3: z.array(ArrayItemSchema).nullable(),
  })
  .transform(({ location3, ...rest }) => ({
    level3: location3,
    ...rest,
  }));

const LocationSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    location2: z.array(LocationLevel2Schema).nullable(),
  })
  .transform(({ location2, ...rest }) => ({
    level2: location2,
    ...rest,
  }));

const OrgLevel3Schema = z
  .object({
    id: z.string(),
    name: z.string(),
    level04: z.array(OrgLevel4Schema).nullable(),
  })
  .transform(({ level04, ...rest }) => ({
    level4: level04,
    ...rest,
  }));

const OrgLevel2Schema = z
  .object({
    id: z.string(),
    name: z.string(),
    level03: z.array(OrgLevel3Schema).nullable(),
  })
  .transform(({ level03, ...rest }) => ({
    level3: level03,
    ...rest,
  }));

const OrgLevelSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    level02: z.array(OrgLevel2Schema).nullable(),
  })
  .transform(({ level02, ...rest }) => ({
    level2: level02,
    ...rest,
  }));

const Level01ByClientSchema = z.object({
  name: z.string(),
  id: z.string(),
  level02: z
    .array(
      z.object({
        name: z.string(),
        id: z.string(),
        level03: z
          .array(
            z.object({
              name: z.string(),
              id: z.string(),
            })
          )
          .nullable(),
      })
    )
    .nullable(),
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

const LocationsSchema = z.array(LocationSchema).nullable();
const OrgLevelsSchema = z.array(OrgLevelSchema).nullable();
const BPHSchema = z.array(BusinessProcessHierarchySchema).nullable();

export const ReferenceDataSchema = z
  .object({
    workstreams: z.array(ArrayItemSchema).nullable(),
    location1: LocationsSchema,
    languages: z.array(ArrayItemSchema).nullable(),
    level01: z.array(OrgLevelSchema).nullable(),
    personas: z.array(ArrayItemSchema).nullable(),
    projectDependencies: z.array(ArrayItemSchema).nullable(),
    channels: z.array(ArrayItemSchema).nullable(),
    changeImpacts: z.array(ChangeImpactItemSchema).nullable(),
    contentTypes: z.array(ArrayItemSchema).nullable(),
    businessProcessHierarchy1: BPHSchema,
    level01ByClient: z.array(Level01ByClientSchema).nullable(),
    level04Mapping: z.array(OrganizationSHGMappingSchema).nullable(),
  })
  .transform(({ location1, level01, businessProcessHierarchy1, level04Mapping, ...rest }) => ({
    locations: location1,
    orgLevels: level01,
    shgMapping: level04Mapping,
    businessProcessHierarchies: businessProcessHierarchy1,
    ...rest,
  }));

export type ReferenceData = z.infer<typeof ReferenceDataSchema>;
export type Locations = z.infer<typeof LocationsSchema>;
export type OrgLevels = z.infer<typeof OrgLevelsSchema>;
export type ArrayItem = z.infer<typeof ArrayItemSchema>;
export type BusinessProcessHierarchies = z.infer<typeof BPHSchema>;
