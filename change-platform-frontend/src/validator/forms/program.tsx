import { z } from 'zod';

// utils
import {
  isPure,
  isValidUTF8,
  isMaliciousPattern,
  isTextValidForInputValueTable,
  isTextValidForInputValueSinglePipe,
} from 'src/utils/validate';

// static
import {
  errorReqField,
  utf8ErrorMessage,
  dompurifyErrorMessage,
  maxCharacterErrorMessage,
  errorEndDateField,
  eventDateWithinRangeErrorMessage,
  errorReqNameField,
  errorReqStartDateField,
  errorReqEndDateField,
  restrictPipeCharacter,
} from 'src/_cmp_static';

// utils
import { formatDateWithMilliseconds } from 'src/utils/formatTime';

const PhaseSchema = z
  .object({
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
      })
      .refine((value) => isTextValidForInputValueSinglePipe(value), {
        message: restrictPipeCharacter,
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

export const ProgramValidationSchema = z.object({
  title: z
    .string({ required_error: errorReqField })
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

  description: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(2000, { message: maxCharacterErrorMessage(2000) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

  sponsor: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(240, { message: maxCharacterErrorMessage(240) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

  leads: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(240, { message: maxCharacterErrorMessage(240) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .transform((value) => (!value ? value.replace(/\s*,\s*/g, ',') : value)),

  programType: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage }),

  phases: z.array(PhaseSchema).nullable(),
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
      .nullish(),
    startDate: z.string().transform(formatDateWithMilliseconds).nullish(),
    endDate: z.string().transform(formatDateWithMilliseconds).nullish(),

    milestones: z
      .array(
        z.object({
          id: z.string().optional(),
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
            .nullish(),

          eventDate: z.string().transform(formatDateWithMilliseconds).nullish(),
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

export const DraftProgramValidationSchema = z.object({
  title: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => value !== null && value !== '', { message: errorReqField })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueSinglePipe(value), {
      message: restrictPipeCharacter,
    })
    .nullish(),

  description: z
    .string()
    .trim()
    .max(240, { message: maxCharacterErrorMessage(240) })
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .nullish(),

  sponsor: z
    .string()
    .trim()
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
    .nullish(),

  programType: z
    .string()
    .trim()
    .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
    .refine((value) => isPure(value), { message: dompurifyErrorMessage })
    .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
    .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
    .nullish(),

  phases: z.array(DraftPhaseSchema).nullish(),
});
