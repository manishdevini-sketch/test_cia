import { z } from 'zod';

// utils
import {
  isPure,
  isValidUTF8,
  isMaliciousPattern,
  isTextValidForInputValueTable,
  isOwnerApproverExceedingLimit,
  isOwnerApproverExceedingCharLimitErrorMessage,
  isValidWithoutPipeSymbol,
  isValidSinglePipeSymbol,
  isTextValidForInputValueSinglePipe,
  isTextValidForInputPipes,
} from 'src/utils/validate';

// static
import {
  errorReqField,
  utf8ErrorMessage,
  dompurifyErrorMessage,
  errorEndDateField,
  maxCharacterErrorMessage,
  ownerExceedingLimitErrorMessageCI,
  maxCharacterErrorMessageForOwner,
  restrictPipeCharacter,
  restrictPipeCharacterForOwner,
  errorChangeImpactStatus,
  emptyArrayErrorMessage,
} from 'src/_cmp_static';

export const Level04ValidationSchema = z.object({
  id: z.string().min(1, { message: errorReqField }),
  perceptionOfChange: z.string().min(1, { message: errorReqField }),
});

export const ChangeImpactDetailValidationSchema = z
  .object({
    title: z
      .string({ required_error: errorReqField })
      .trim()
      .min(1, { message: errorReqField })
      .max(240, { message: maxCharacterErrorMessage(240) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
      .refine((value) => isValidWithoutPipeSymbol(value), { message: restrictPipeCharacter })
      .refine((value) => isTextValidForInputValueSinglePipe(value), {
        message: restrictPipeCharacter,
      }),

    summary: z
      .string({ required_error: errorReqField })
      .trim()
      .min(1, { message: errorReqField })
      .max(2000, { message: maxCharacterErrorMessage(2000) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

    currentState: z
      .string()
      .trim()
      .min(1, { message: errorReqField })
      .max(2000, { message: maxCharacterErrorMessage(2000) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

    futureState: z
      .string()
      .trim()
      .min(1, { message: errorReqField })
      .max(2000, { message: maxCharacterErrorMessage(2000) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

    owner: z
      .string()
      .trim()
      .min(1, { message: errorReqField })
      .max(4800, { message: maxCharacterErrorMessage(4800) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isOwnerApproverExceedingLimit(value), {
        message: ownerExceedingLimitErrorMessageCI,
      })
      .refine((value) => isOwnerApproverExceedingCharLimitErrorMessage(value), {
        message: maxCharacterErrorMessageForOwner,
      })
      .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage })
      .refine((value) => isValidSinglePipeSymbol(value), { message: restrictPipeCharacterForOwner })
      .refine((value) => isTextValidForInputPipes(value), {
        message: restrictPipeCharacterForOwner,
      })
      .transform((value) => (value && value.length > 0 ? value.split('|') : null)),

    creator: z
      .string()
      .trim()
      .min(1, { message: errorReqField })
      .max(255, { message: maxCharacterErrorMessage(255) })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage })
      .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
      .refine((value) => isTextValidForInputValueTable(value), { message: dompurifyErrorMessage }),

    startDate: z.string().min(1, { message: errorReqField }),
    endDate: z.string().nullish(),
    changeImpactStatus: z.string().min(1, { message: errorChangeImpactStatus }),
    level04: z.array(Level04ValidationSchema).min(1),
    changeImpactState: z.string().nullish(),
    degreeOfImpactPeople: z.string().min(1, { message: errorReqField }),
    degreeOfImpactProcess: z.string().min(1, { message: errorReqField }),
    degreeOfImpactTechnology: z.string().min(1, { message: errorReqField }),
    riskLevel: z.string().min(1, { message: errorReqField }),
    riskLikelihood: z.string().min(1, { message: errorReqField }),
    location1Ids: z.array(z.string()).nullish(),
    location2Ids: z.array(z.string()).nullish(),
    location3Ids: z.array(z.string()).nullish(),
    workstreamIds: z.array(z.string()).nullish(),
    businessProcessLevel1Ids: z.array(z.string()).nullish(),
    businessProcessLevel2Ids: z.array(z.string()).nullish(),
    businessProcessLevel3Ids: z.array(z.string()).nullish(),
    projectDependencyIds: z
      .array(z.string())
      .nullish()
      .transform((value) => (value && value.length > 0 ? value.join(';') : null)),
    notes: z
      .object({
        notes: z
          .string()
          .max(4000, { message: maxCharacterErrorMessage(4000) })
          .refine((value) => isPure(value), { message: dompurifyErrorMessage })
          .refine((value) => !isMaliciousPattern(value), { message: dompurifyErrorMessage })
          .refine((value) => isTextValidForInputValueTable(value), {
            message: dompurifyErrorMessage,
          })
          .nullish(),
      })
      .nullish(),
    people: z.object({
      employeeExperience: z.string().min(1, { message: errorReqField }),
      leadership: z.string().min(1, { message: errorReqField }),
      cultureAndBehavior: z.string().min(1, { message: errorReqField }),
      learningOrSkilling: z.string().min(1, { message: errorReqField }),
      IDE: z.string().min(1, { message: errorReqField }),
    }),
    process: z.object({
      governance: z.string().min(1, { message: errorReqField }),
      opModel: z.string().min(1, { message: errorReqField }),
      orgDesign: z.string().min(1, { message: errorReqField }),
      processAndProcedures: z.string().min(1, { message: errorReqField }),
      sustainability: z.string().min(1, { message: errorReqField }),
      rolesAndResponsibilities: z.string().min(1, { message: errorReqField }),
      waysOfWorking: z.string().min(1, { message: errorReqField }),
    }),
    technology: z.object({
      dataAndAnalytics: z.string().min(1, { message: errorReqField }),
      insightsAndReporting: z.string().min(1, { message: errorReqField }),
      security: z.string().min(1, { message: errorReqField }),
      systemsAndPlatforms: z.string().min(1, { message: errorReqField }),
      toolsAndTemplates: z.string().min(1, { message: errorReqField }),
    }),
    interventions: z.array(z.string()).nonempty({
      message: emptyArrayErrorMessage,
    }),
  })
  .refine(
    (data) =>
      data.endDate && data.startDate ? new Date(data.endDate) >= new Date(data.startDate) : true,
    {
      message: errorEndDateField,
      path: ['endDate'],
    }
  );
