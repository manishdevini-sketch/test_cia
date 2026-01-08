import { z } from 'zod';
// utils
import { isTextContailOnlyAlphanumeric } from 'src/utils/validate';

// static
import { errorReqField, maxCharacterErrorMessage, clientLabelValidValue } from 'src/_cmp_static';

export const ClientLabelDetailValidationSchema = z.object({
  location1: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  location2: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  location3: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  level01: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  level02: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  level03: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  level04: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  processLevel1: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  processLevel2: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),

  processLevel3: z
    .string({ required_error: errorReqField })
    .trim()
    .min(1, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) })
    .refine((value) => isTextContailOnlyAlphanumeric(value), { message: clientLabelValidValue }),
});
