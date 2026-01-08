import { z } from 'zod';

// Static Error Messages
import { errorReqField, maxCharacterErrorMessage } from 'src/_cmp_static';

// Helper to create field schema
const createFieldSchema = (isRequired = false) =>
  z
    .string(isRequired ? { required_error: errorReqField } : {})
    .trim()
    .min(isRequired ? 1 : 0, { message: errorReqField })
    .max(50, { message: maxCharacterErrorMessage(50) });

export const getDynamicValidationSchema = (formData) => {
  const schemaFields: Record<string, z.ZodTypeAny> = {}; // Type assertion here

  if (formData.location1 === 'Custom') {
    schemaFields.customLocationLevel1 = createFieldSchema(true);
  }
  if (formData.location2 === 'Custom') {
    schemaFields.customLocationLevel2 = createFieldSchema(true);
  }
  if (formData.location3 === 'Custom') {
    schemaFields.customLocationLevel3 = createFieldSchema(true);
  }
  if (formData.level === 'Custom') {
    schemaFields.level01 = createFieldSchema(true);
    schemaFields.level02 = createFieldSchema(true);
    schemaFields.level03 = createFieldSchema(true);
  }
  if (formData.processLevel === 'Custom') {
    schemaFields.processLevel1 = createFieldSchema(true);
    schemaFields.processLevel2 = createFieldSchema(true);
    schemaFields.processLevel3 = createFieldSchema(true);
  }

  return z.object(schemaFields);
};
