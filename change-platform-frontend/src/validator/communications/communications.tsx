// zod schema
import { z } from 'zod';

// constants
import { Priority, Status, Channel } from 'src/constants/communications';

// static
import { errorReqField } from 'src/_cmp_static';

// utils
import { formatDateWithMilliseconds } from 'src/utils/formatTime';

const TDateISO = z.string().min(1, { message: errorReqField }); // date format here is YYYY-MM-DD

const CommunicationWorkstreamSchema = z.object({
  name: z.string(),
  id: z.string(),
});

const PersonaSchema = z.object({
  name: z.string(),
  id: z.string(),
});

const WorkStreamPersonaSchema = z.object({
  personaIds: z.array(z.string()).optional().nullable(),
  id: z.string(),
});

const LevelSchema = z
  .object({
    id: z.string().nullable(),
    name: z.string().nullable(),
  })
  .nullable();

const CommunicationExtendedPropsSchema = z.object({
  channel: z.string(),
  content: z.array(z.string()).optional().nullable(),
  owner: z.string().optional().nullable(),
  frequency: z.string().nullable(),
  level04Ids: z.array(z.string()),
  changeImpactIds: z.array(z.string()).optional().nullable(),
  priority: z.nativeEnum(Priority),
  approver: z.string().optional().nullable(),
  sender: z.string(),
  location1Ids: z.array(z.string()).optional().nullable(),
  workstreams: z.array(CommunicationWorkstreamSchema).optional().nullable(),
  internalOrExternal: z.string().optional().nullable(),
  legalContact: z.string().optional().nullable(),
  contentSources: z.string().optional().nullable(),
  engagementLevel: z.number().optional().nullable(),
  languageIds: z.array(z.string()).optional().nullable(),
  personas: z.array(PersonaSchema).nullable(),
  projectId: z.string().nullable(),
  projectName: z.string().nullable(),
});

const LowercaseStatusSchema = z.string().refine((value) =>
  // Check if the lowercase value exists in the Status enum
  Object.values(Status)
    .map((status) => status.toLowerCase())
    .includes(value.toLowerCase())
);

export const CommunicationSchema = z
  .object({
    id: z.string(),
    communicationId: z.string(),
    name: z.string(),
    description: z.string(),
    status: LowercaseStatusSchema,
    startDate: TDateISO,
    endDate: TDateISO.nullable(),
    extendedProps: z.array(CommunicationExtendedPropsSchema),
  })
  .describe(
    'above is the schema for the API structure, below we transform it into our FE structure'
  )
  .transform(({ name, description, status, startDate, extendedProps, ...rest }) => {
    const {
      channel,
      content,
      owner,
      frequency,
      level04Ids,
      changeImpactIds,
      approver,
      sender,
      location1Ids,
      workstreams,
      internalOrExternal,
      legalContact,
      contentSources,
      engagementLevel,
      languageIds,
      personas,
      ...remainingExtendedProps
    } = extendedProps[0] || {};

    return {
      title: name,
      subtitle: description,
      communicationStatus: status,
      channelMedium: channel,
      contentEventType: content ?? undefined,
      owner: owner ?? null,
      frequency: frequency ?? undefined,
      date: startDate,
      stakeholderGroups: level04Ids ?? undefined,
      changeImpacts: changeImpactIds ?? undefined,
      senderOrganizer: sender,
      locations: location1Ids ?? undefined,
      workstreams: workstreams?.map((ws) => ws.name),
      internalExternal: internalOrExternal ?? null,
      legalPOC: legalContact ?? null,
      contentSources: contentSources ?? null,
      engagement: engagementLevel ? `${engagementLevel}` : null,
      languages: languageIds ?? undefined,
      persona: personas ?? undefined,
      ...remainingExtendedProps,
      ...rest,
      // Note: the following fields come as string but need to be cast into an array
      approver,
    };
  });

export const CEDetailSchema = z
  .object({
    id: z.string(),
    communicationId: z.string(),
    title: z.string(),
    description: z.string(),
    status: z.nativeEnum(Status),
    startDate: TDateISO.transform(formatDateWithMilliseconds),
    endDate: TDateISO.transform(formatDateWithMilliseconds).nullable(),
    channel: z.nativeEnum(Channel),
    content: z.array(z.string()).optional().nullable(),
    owner: z.array(z.string()),
    frequency: z.string().nullable(),
    level04: z.array(WorkStreamPersonaSchema).optional().nullable(),
    changeImpactIds: z.array(z.string()).optional().nullable(),
    priority: z.nativeEnum(Priority),
    approver: z.array(z.string()),
    sender: z.string(),
    location1Ids: z.array(z.string()).optional().nullable(),
    location2Ids: z.array(z.string()).optional().nullable(),
    location3Ids: z.array(z.string()).optional().nullable(),
    workstreamIds: z.array(z.string()).optional().nullable(),
    internalOrExternal: z.string().optional().nullable(),
    legalContact: z.string().optional().nullable(),
    contentSources: z.string().optional().nullable(),
    engagementLevel: z.number().optional().nullable(),
    languageIds: z.array(z.string()).optional().nullable(),
  })
  .transform(
    ({
      workstreamIds,
      location1Ids,
      sender,
      internalOrExternal,
      legalContact,
      level04,
      status,
      content,
      channel,
      startDate,
      description,
      languageIds,
      engagementLevel,
      changeImpactIds,
      owner,
      approver,
      ...rest
    }) => ({
      engagement: engagementLevel ? `${engagementLevel}` : null,
      languages: languageIds ?? undefined,
      changeImpacts: changeImpactIds ?? undefined,
      communicationStatus: status,
      subtitle: description,
      channelMedium: channel,
      contentEventType: content ?? undefined,
      date: startDate,
      stakeholderGroups: level04?.map((ws) => ws.id),
      internalExternal: internalOrExternal ?? null,
      legalPOC: legalContact ?? null,
      senderOrganizer: sender,
      workstreams: workstreamIds ?? undefined,
      locations: location1Ids ?? undefined,
      owner: owner ? owner.join('|').toString() : null,
      approver: approver ? approver.join('|').toString() : null,
      ...rest,
    })
  );

export const CommsTableDataSchema = z
  .object({
    id: z.string(),
    communicationId: z.string(),
    name: z.string(),
    description: z.string().optional().nullable().optional(),
    status: LowercaseStatusSchema.optional(),
    startDate: TDateISO.optional(),
    endDate: TDateISO.optional(),
    channel: z.string().optional(),
    content: z.array(z.string()).optional().nullable().optional(),
    owner: z.string().optional().nullable().optional(),
    frequency: z.string().nullable().optional(),
    level04: z.array(z.string()).optional().nullable().optional(),
    level03: z.array(z.string()).optional().nullable().optional(),
    level02: z.array(z.string()).optional().nullable().optional(),
    level01: z.array(z.string()).optional().nullable().optional(),
    changeImpact: z.number().optional().nullable().optional(),
    priority: z.nativeEnum(Priority).optional(),
    approver: z.string().optional().nullable().optional(),
    sender: z.string().optional(),
    location1: z.array(z.string()).optional().nullable(),
    location2: z.array(z.string()).optional().nullable(),
    location3: z.array(z.string()).optional().nullable(),
    workstreams: z.array(CommunicationWorkstreamSchema).optional().nullable(),
    internalOrExternal: z.string().optional().nullable(),
    legalContact: z.string().optional().nullable(),
    contentSources: z.string().optional().nullable(),
    engagementLevel: z.number().optional().nullable(),
    languages: z.array(z.string()).optional().nullable(),
    personas: z.array(PersonaSchema).nullable().optional(),
    projectId: z.string().nullable().optional(),
    projectName: z.string().nullable().optional(),
    assignedInterventions: z.array(z.string()).optional().nullable(),
  })
  .transform(
    ({
      name,
      description,
      status,
      startDate,
      channel,
      content,
      owner,
      frequency,
      level04,
      level03,
      level02,
      level01,
      changeImpact,
      sender,
      location1,
      location2,
      location3,
      workstreams,
      internalOrExternal,
      legalContact,
      contentSources,
      engagementLevel,
      languages,
      personas,
      ...rest
    }) => ({
      title: name,
      subtitle: description,
      communicationStatus: status,
      channelMedium: channel,
      contentEventType: content ?? undefined,
      owner: owner ?? null,
      frequency: frequency ?? undefined,
      date: startDate,
      stakeholderGroups: level04 ?? undefined,
      level03Ids: level03 ?? undefined,
      level02Ids: level02 ?? undefined,
      level01Ids: level01 ?? undefined,
      changeImpacts: changeImpact ?? undefined,
      senderOrganizer: sender,
      locations: location1 ?? undefined,
      location2Ids: location2 ?? undefined,
      location3Ids: location3 ?? undefined,
      workstreams: workstreams?.map((ws) => ws.name),
      internalExternal: internalOrExternal ?? null,
      legalPOC: legalContact ?? null,
      contentSources: contentSources ?? null,
      engagement: engagementLevel ? `${engagementLevel}` : null,
      languages: languages ?? undefined,
      persona: personas ?? undefined,
      ...rest,
    })
  );

export const CommsTableSchema = z.preprocess((ceTableData) => {
  if (Array.isArray(ceTableData)) {
    return ceTableData.filter((tableData) => {
      try {
        CommsTableDataSchema.parse(tableData);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(CommsTableDataSchema).nullish());

export const CommsTableConfigSchema = z
  .object({
    activeColumns: z
      .array(z.object({ name: z.string(), isFreeze: z.boolean(), columnWidth: z.number() }))
      .optional()
      .nullable(),
    sortBy: z.string(),
    sortDir: z.union([z.string(), z.boolean()]),
  })
  .nullable();

export type Communication = z.infer<typeof CommunicationSchema>;
export type CommunicationDetails = z.infer<typeof CEDetailSchema>;

// Filter out the entries that are invalid and keep those that are valid
export const CommunicationsArraySchema = z.preprocess((communications) => {
  // Ensure input is an array
  if (Array.isArray(communications)) {
    // Filter out invalid communications
    return communications.filter((communication) => {
      try {
        CommunicationSchema.parse(communication);
        return true;
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(error);
        return false;
      }
    });
  }
  return [];
}, z.array(CommunicationSchema).nullable());

export type CommunicationsArray = z.infer<typeof CommunicationsArraySchema>;
export type CommsTableData = z.infer<typeof CommsTableDataSchema>;
export type ProgramCommsTableData = z.infer<typeof CommsTableDataSchema>;
export type CommsTable = z.infer<typeof CommsTableSchema>;
export type ProgramCommsTable = z.infer<typeof CommsTableSchema>;
export type CommunicationTableLevelDetailStyle = z.infer<typeof LevelSchema>;
export type CommsTableConfig = z.infer<typeof CommsTableConfigSchema>;
