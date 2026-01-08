import { z } from 'zod';

// utils
import {
  isPure,
  isValidUTF8,
  isMaliciousPattern,
  isTextValidForInputValueTable,
  isTextValidForInputValueWithoutPipe,
} from 'src/utils/validate';

// static
import {
  errorReqField,
  utf8ErrorMessage,
  dompurifyErrorMessage,
  errorEndDateField,
  maxCharacterErrorMessage,
  eventDateWithinRangeErrorMessage,
  errorReqNameField,
  errorReqStartDateField,
  errorReqEndDateField,
  restrictPipeCharacter,
} from 'src/_cmp_static';

// utils
import { formatDateWithMilliseconds } from 'src/utils/formatTime';

const WorkstreamValidationSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueWithoutPipe(value), {
      message: restrictPipeCharacter,
    }),

  identityLead: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .optional(),
});

const PhaseSchema = z
  .object({
    id: z.string().optional(),
    name: z
      .string({ required_error: errorReqNameField })
      .trim()
      .min(1, { message: errorReqNameField })
      .max(240, { message: maxCharacterErrorMessage(240) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), {
        message: dompurifyErrorMessage,
      }),
    startDate: z
      .string({ required_error: errorReqStartDateField })
      .transform(formatDateWithMilliseconds),
    endDate: z
      .string({ required_error: errorReqEndDateField })
      .transform(formatDateWithMilliseconds),
    milestones: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z
            .string({ required_error: errorReqField })
            .trim()
            .min(1, { message: errorReqField })
            .max(240, { message: maxCharacterErrorMessage(240) })
            .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
            .refine((value) => isPure(value), { message: dompurifyErrorMessage })
            .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
            .refine((value) => isTextValidForInputValueTable(value), {
              message: dompurifyErrorMessage,
            }),

          eventDate: z.string().transform(formatDateWithMilliseconds),
        })
      )
      .nullish(),
  })
  .superRefine((data, context) => {
    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    data.milestones?.forEach((milestone, index) => {
      const eventDate = new Date(milestone.eventDate);

      if (eventDate < startDate || eventDate > endDate) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [`milestones.${index}.eventDate`],
          message: eventDateWithinRangeErrorMessage,
        });
      }
    });
  })
  .refine(
    (data) =>
      data.endDate && data.startDate ? new Date(data.endDate) >= new Date(data.startDate) : true,
    {
      message: errorEndDateField,
      path: ['endDate'],
    }
  );

export const ProjectValidationSchema = z.object({
  title: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => value !== null && value !== '', { message: errorReqField })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueWithoutPipe(value), {
      message: restrictPipeCharacter,
    }),

  description: z
    .string({ required_error: errorReqField })
    .trim()
    .max(2000, { message: maxCharacterErrorMessage(2000) }) // Need to check max characters
    .refine((value) => value !== null && value !== '', { message: errorReqField })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .nullable(),

  leads: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .nullable(),
  workstreams: z.array(WorkstreamValidationSchema).nullable(),
  phases: z.array(PhaseSchema).nullable(),
});

const DraftWorkstreamValidationSchema = z.object({
  id: z.string().optional(),
  name: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueWithoutPipe(value), {
      message: restrictPipeCharacter,
    })
    .nullish(),

  identityLead: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .nullish(),
});

const DraftPhaseSchema = z
  .object({
    name: z
      .string()
      .trim()
      .max(240, { message: maxCharacterErrorMessage(240) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), {
        message: dompurifyErrorMessage,
      })
      .optional()
      .nullish(),
    startDate: z.string().transform(formatDateWithMilliseconds).optional().nullish(),

    endDate: z.string().transform(formatDateWithMilliseconds).optional().nullish(),

    milestones: z
      .array(
        z.object({
          id: z.string().optional(),
          name: z
            .string()
            .trim()
            .min(1, { message: errorReqField })
            .max(240, { message: maxCharacterErrorMessage(240) })
            .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
            .refine((value) => isPure(value), { message: dompurifyErrorMessage })
            .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
            .refine((value) => isTextValidForInputValueTable(value), {
              message: dompurifyErrorMessage,
            }),

          eventDate: z.string().transform(formatDateWithMilliseconds),
        })
      )
      .nullish(),
  })
  .superRefine((data, context) => {
    if (!data.startDate || !data.endDate) {
      return;
    }

    const startDate = new Date(data.startDate);
    const endDate = new Date(data.endDate);

    data.milestones?.forEach((milestone, index) => {
      if (!milestone.eventDate) return;
      const eventDate = new Date(milestone.eventDate);

      if (eventDate < startDate || eventDate > endDate) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: [`milestones.${index}.eventDate`],
          message: eventDateWithinRangeErrorMessage,
        });
      }
    });
  })
  .refine(
    (data) =>
      data.endDate && data.startDate ? new Date(data.endDate) >= new Date(data.startDate) : true,
    {
      message: errorEndDateField,
      path: ['endDate'],
    }
  );

export const DraftProjectValidationSchema = z.object({
  title: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueWithoutPipe(value), {
      message: restrictPipeCharacter,
    })
    .nullish(),

  description: z
    .string()
    .trim()
    .max(2000, { message: maxCharacterErrorMessage(2000) }) // Need to check max characters
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .nullish(),

  leads: z
    .string()
    .trim()
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .optional()
    .nullish(),

  workstreams: z.array(DraftWorkstreamValidationSchema).nullish(),
  phases: z.array(DraftPhaseSchema).nullish(),
});
