// zod
import { z } from 'zod';

// static
import {
  errorReqField,
  modalErrorReqField,
  maxCharacterErrorMessage,
  utf8ErrorMessage,
  dompurifyErrorMessage,
  restrictPipeCharacter,
  restrictPipeCharacterForOwner,
  restrictPipeCharacterForApprover,
  outofRangeErrorMessage,
  ownerExceedingLimitErrorMessage,
  approverExceedingLimitErrorMessage,
  maxCharacterErrorMessageForOwner,
  maxCharacterErrorMessageForApprover,
  invalidInput,
} from 'src/_cmp_static';

// utils
import {
  isValidUTF8,
  isPure,
  isMaliciousPattern,
  isTextValidForInputValueTable,
  isOwnerApproverExceedingLimit,
  isOwnerApproverExceedingCharLimitErrorMessage,
  containsNonNumeric,
  isTextValidForInputValueSinglePipe,
  isTextValidForInputValueDoublePipe,
  isTextValidForInputPipes,
} from 'src/utils/validate';

export const DataPayloadCommsProps = z
  .object({
    id: z.string(),
    level: z.string(),
    workstreams: z.array(z.string()),
    stakeholders: z.array(z.string()),
    location1: z.array(z.string()),
    location2: z.array(z.string()),
    location3: z.array(z.string()),
    bph1: z.array(z.string()),
    bph2: z.array(z.string()),
    bph3: z.array(z.string()),
    level01Ids: z.array(z.string()),
    level02Ids: z.array(z.string()),
    level03Ids: z.array(z.string()),
    content: z.string().optional(),
    channel: z.string().optional(),
    month: z.record(
      z.object({
        startDate: z.string().refine((value) => value !== '', { message: errorReqField }),
        endDate: z.string().refine((value) => value !== '', { message: errorReqField }),
      })
    ),
  })
  .transform(
    ({
      workstreams,
      stakeholders,
      location1,
      location2,
      location3,
      bph1,
      bph2,
      bph3,
      ...rest
    }) => ({
      workstreamIds: workstreams,
      level04Ids: stakeholders,
      location1Ids: location1,
      location2Ids: location2,
      location3Ids: location3,
      businessProcessLevel1Ids: bph1,
      businessProcessLevel2Ids: bph2,
      businessProcessLevel3Ids: bph3,
      ...rest,
    })
  );

export const CommunicationDetailValidationSchema = z.object({
  title: z
    .string({
      required_error: errorReqField,
    })
    .trim()
    .min(1, { message: errorReqField })
    .max(240, { message: maxCharacterErrorMessage(240) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueSinglePipe(value), {
      message: restrictPipeCharacter,
    }),

  subtitle: z
    .string({
      required_error: errorReqField,
    })
    .trim()
    .min(1, { message: errorReqField })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => containsNonNumeric(value), { message: invalidInput }),

  owner: z
    .string()
    .trim()
    .max(4800, { message: maxCharacterErrorMessage(4800) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isOwnerApproverExceedingLimit(value), {
      message: ownerExceedingLimitErrorMessage,
    })
    .refine((value) => isOwnerApproverExceedingCharLimitErrorMessage(value), {
      message: maxCharacterErrorMessageForOwner,
    })
    .refine((value) => isTextValidForInputPipes(value), {
      message: restrictPipeCharacterForOwner,
    })
    .optional()
    .nullable(),

  approver: z
    .string()
    .trim()
    .max(4800, { message: maxCharacterErrorMessage(4800) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isOwnerApproverExceedingLimit(value), {
      message: approverExceedingLimitErrorMessage,
    })
    .refine((value) => isOwnerApproverExceedingCharLimitErrorMessage(value), {
      message: maxCharacterErrorMessageForApprover,
    })
    .refine((value) => isTextValidForInputValueDoublePipe(value), {
      message: restrictPipeCharacterForApprover,
    })
    .refine((value) => isTextValidForInputPipes(value), {
      message: restrictPipeCharacterForApprover,
    })
    .optional()
    .nullable(),

  contentSources: z
    .string()
    .trim()
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .optional()
    .nullable(),

  communicationStatus: z
    .string({ required_error: errorReqField })
    .refine((value) => value !== null && value !== '', { message: errorReqField }),

  channelMedium: z
    .string({ required_error: errorReqField })
    .refine((value) => value !== null && value !== '', { message: errorReqField }),

  contentEventType: z.array(z.string()).refine((arr) => arr.length > 0, { message: errorReqField }),

  engagement: z
    .string()
    .refine(
      (value) =>
        value === null ||
        (!Number.isNaN(Number(value)) && Number(value) >= 1 && Number(value) <= 100),
      { message: outofRangeErrorMessage }
    )
    .refine((value) => value === '' || isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => value === '' || isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => value === '' || !isMaliciousPattern(value), {
      message: dompurifyErrorMessage,
    })
    .refine((value) => value === '' || isTextValidForInputValueTable(value), {
      message: dompurifyErrorMessage,
    })
    .optional()
    .nullable(),

  senderOrganizer: z
    .string({ required_error: errorReqField })
    .trim()
    .refine((value) => value !== '', { message: errorReqField })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

  date: z
    .string({
      required_error: errorReqField,
    })
    .refine((value) => value !== '', { message: errorReqField }),

  endDate: z.string().nullish(),

  stakeholderGroups: z
    .array(z.string(), { required_error: modalErrorReqField })
    .refine((arr) => arr !== null && arr.length > 0, {
      message: modalErrorReqField,
    }),

  priority: z
    .string({ required_error: errorReqField })
    .refine((value) => value !== null && value !== '', { message: errorReqField }),

  changeImpacts: z.array(z.string()).optional(),
  workstreams: z.array(z.string()).optional(),
  internalExternal: z.string().optional().nullable(),
  legalPOC: z.string().optional().nullable(),
  languages: z.array(z.string()).optional(),
});

type KeyMapping = { [key: string]: string };

// Dynamically replace FE zod schema keys to backend schema before forming the payload
export function replaceKeys(
  obj: { [key: string]: unknown },
  keyMapping: KeyMapping
): { [key: string]: unknown } {
  return Object.keys(obj).reduce(
    (acc, key) => {
      const newKey = keyMapping[key] || key;
      return { ...acc, [newKey]: obj[key] };
    },
    {} as { [key: string]: unknown }
  );
}

// Map FE key attributes to BE schema
export const keyMapping = {
  subtitle: 'description',
  channelMedium: 'channel',
  contentEventType: 'content',
  date: 'startDate',
  senderOrganizer: 'sender',
  communicationStatus: 'status',
  stakeholderGroups: 'level04Ids',
  engagement: 'engagementLevel',
  changeImpacts: 'changeImpactIds',
  workstreams: 'workstreamIds',
  internalExternal: 'internalOrExternal',
  legalPOC: 'legalContact',
  languages: 'languageIds',
};

export const convertToISO = (dateString: string) => {
  if (dateString !== '') {
    return new Date(
      new Date(dateString).toLocaleString('en-US', {
        timeZone: 'UTC',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      })
    ).toISOString();
  }
  return null;
};

export type DataPayloadCommsPropsType = z.infer<typeof DataPayloadCommsProps>;
