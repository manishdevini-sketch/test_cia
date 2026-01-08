'use client';

// react
import { ChangeEvent, useState } from 'react';
// mui
import { Stack, useTheme, Box, styled } from '@mui/material';

// zod
import { z, ZodError } from 'zod';

// components
import { IHandleForm } from '@/[programId]/cmp-my-projects/(project-form)/ProjectForm';

// stories
import MultiTextFieldLayout from '@/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';
import CustomDatePicker from '@/stories/components/CustomDatePicker/CustomDatePicker';
import { MultiActionButton } from '@/stories/components/Button';
import { DetailsDetailsSection } from '@/stories/components/DetailsDetailsSection';
import { Iconify } from '@/stories/components/Iconify';
import InputField from '@/stories/components/InputField/InputField';

// constants
import { Field } from 'src/constants/projects';

// validator
import { Project } from 'src/validator/project';

// utils
import { isPure, isValidUTF8 } from 'src/utils/validate';

// static
import {
  projectFormInitial,
  errorReqField,
  errorEndDateField,
  utf8ErrorMessage,
  dompurifyErrorMessage,
} from 'src/_cmp_static';

interface Formfield {
  name: string;
  displayName?: string;
  placeholder?: string;
  isRequired: boolean;
  characterLimit?: number;
  type: string;
  keyName?: string;
  subFields?: Formfield[];
}

const StickyBox = styled(Stack)(({ theme }) => ({
  position: 'fixed',
  bottom: 0,
  left: 0,
  right: 0,
  backgroundColor: theme.palette.common.white,
}));

const fields: Formfield[] = [
  {
    name: 'leads',
    displayName: 'Project leads',
    placeholder: 'Enter one or more project lead names',
    isRequired: true,
    characterLimit: 50,
    type: 'textField',
  },
  {
    name: 'maxChars',
    displayName: 'Max Characters test',
    placeholder: 'field tests max characters',
    isRequired: true,
    characterLimit: 50,
    type: 'textField',
  },
  {
    name: 'optional',
    displayName: 'Optional test',
    placeholder: 'field is optional',
    isRequired: false,
    characterLimit: 50,
    type: 'textField',
  },
  {
    name: 'testUnicode',
    displayName: 'Test for unicode characters',
    placeholder: 'field tests for unicode',
    isRequired: true,
    characterLimit: 50,
    type: 'textField',
  },
  {
    name: 'startDate',
    keyName: 'startDate',
    displayName: 'Test for start date',
    placeholder: 'field tests for start date',
    isRequired: true,
    type: 'dateField',
  },
  {
    name: 'endDate',
    keyName: 'endDate',
    displayName: 'Test for end date',
    placeholder: 'field tests for end date',
    isRequired: false,
    type: 'dateField',
  },
  {
    name: 'password',
    keyName: 'password',
    displayName: 'Password',
    placeholder: 'field tests for password',
    isRequired: false,
    type: 'textField',
  },
  {
    name: 'confirmPassword',
    keyName: 'confirmPassword',
    displayName: 'Confirm Password',
    placeholder: 'field tests for confirm password',
    isRequired: false,
    type: 'textField',
  },
  {
    name: 'phases',
    displayName: 'Phases',
    type: 'arrayField',
    isRequired: true,
    subFields: [
      {
        name: 'name',
        isRequired: true,
        displayName: 'phase name',
        placeholder: 'insert phase name',
        type: 'textField',
      },
      {
        name: 'startDate',
        isRequired: true,
        displayName: 'start date',
        placeholder: 'select start date',
        type: 'dateField',
      },
    ],
  },
];

// zod schema
const schema = z
  .object({
    leads: z
      .string()
      // this is needed because string checks only for string type. '' would be a valid string
      .min(1, { message: errorReqField })
      .max(50, { message: 'Max 50 characters' }),
    maxChars: z
      .string()
      // this will never really be applied, since the charlimit already restricts the input field
      .max(50, { message: 'Max 50 characters' }),
    optional: z.string().max(50, { message: 'Max 50 characters' }).optional(),
    testUnicode: z
      .string()
      .min(1, { message: errorReqField })
      .max(50, { message: 'Max 50 characters' })
      .refine((value) => isValidUTF8(value), { message: utf8ErrorMessage })
      .refine((value) => isPure(value), { message: dompurifyErrorMessage }),
    startDate: z.string().min(1, { message: errorReqField }),
    endDate: z.string().min(1, { message: errorReqField }).optional(),
    password: z.string().min(1, { message: errorReqField }),
    confirmPassword: z.string().min(1, { message: errorReqField }),
    phases: z.array(
      z.object({
        name: z.string().min(1, { message: errorReqField }),
        startDate: z
          .string({
            // This error message appears when a required field receives an undefined value.
            required_error: errorReqField,
          })
          .min(1, { message: errorReqField }),
      })
    ),
  })
  .refine((data) => (data.endDate ? new Date(data.endDate) >= new Date(data.startDate) : true), {
    message: errorEndDateField,
    path: ['endDate'], // path of error
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export default function SampleForm() {
  const theme = useTheme();
  const [form, setForm] = useState<Project>({
    ...projectFormInitial,
  });

  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  const clearErrorField = (name: string, rowId?: string, subRowId?: string) => {
    const rowKey = rowId ? rowId.replace('-', '.') : undefined;
    const subRowKey = subRowId ? subRowId.replace('-', '.') : undefined;
    const errorPath = rowKey
      ? subRowKey
        ? `${rowKey}.${subRowKey}.${name}`
        : `${rowKey}.${name}`
      : name;
    setErrors((prevErrors) => ({ ...prevErrors, [errorPath]: '' }));
  };

  const handleForm = ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => {
    const key = keyName as string;
    const subKey = subKeyName as string;

    if (rowId) {
      const updatedKeyArray = form[key].map((item, index) => {
        if (`${key}-${index}` === rowId) {
          if (subRowId) {
            const updatedSubKeyArray = item[subKey].map(
              (el, subIndex) =>
                `${subKey}-${subIndex}` === subRowId
                  ? { ...el, [name]: value } // Create a new object with updated property
                  : el // Return original if not updated
            );
            return { ...item, [subKey]: updatedSubKeyArray };
          }
          return { ...item, [name]: value }; // Create a new object with updated property
        }
        return item; // Return the original item if it doesn't match
      });

      setForm({ ...form, [key]: updatedKeyArray });
    } else {
      setForm({ ...form, [name]: value });
    }

    // Clear the error for this field
    clearErrorField(name, rowId, subRowId);
  };

  const handleChange = (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => {
    const { name, value } = e.target;
    handleForm({
      keyName,
      value,
      name,
      rowId,
      subRowId,
      subKeyName,
    });
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const saveForm = (formData: Project) => {
    // Proceed with form submission or other actions
    // Use the formData as payload for your mutation
  };

  const handleSave = () => {
    try {
      const formData = schema.parse(form);
      setErrors({}); // Clear all errors
      saveForm(formData as unknown as Project);
    } catch (e) {
      if (e instanceof ZodError) {
        // Handle validation errors
        const fieldErrors: { [key: string]: string } = {};
        e.errors.forEach((error) => {
          if (error.path && error.path.length > 0) {
            const errorPath = error.path.join('.');
            fieldErrors[errorPath] = error.message;
          }
        });
        setErrors(fieldErrors);
      }
    }
  };

  return (
    <Stack spacing={2} alignItems={'center'}>
      <DetailsDetailsSection
        icon={<Iconify icon={'ic:outline-groups'} sx={{ width: '24px', height: '24px' }} />}
        title="Sample Form Validation using Zod Schema"
        showEditIcon={false}
        showInfoIcon={false}
        isRequired
        dividerSx={{
          borderColor: theme.palette.cmp.strokeLow,
        }}
        stackProps={{
          display: 'flex',
          flexDirection: 'column',
          rowGap: theme.spacing(4),
          paddingBottom: '100px',
        }}
      >
        {fields.map((field) => (
          <MultiTextFieldLayout key={field.name}>
            <Box>
              {field.type === 'textField' && (
                <InputField
                  key={field.name}
                  name={field.name}
                  label={field.displayName || ''}
                  placeholder={field.placeholder}
                  value={form[field.name] || ''}
                  isRequired={field.isRequired}
                  isEditMode
                  characterLimit={field.characterLimit}
                  onChange={handleChange}
                  type={field.type as Field}
                  hasError={!!errors[field.name]}
                  helperText={errors[field.name] || ''}
                />
              )}

              {field.type === 'dateField' && (
                <CustomDatePicker
                  label={field.displayName}
                  selectedDate={form[field.name] ? new Date(form[field.name]) : undefined}
                  onChange={(newDate: Date | undefined) => {
                    handleForm({
                      keyName: field.keyName,
                      value: newDate?.toString(),
                      name: field.name,
                    });
                  }}
                  isEmpty
                  placeholder={field.placeholder}
                  icon={
                    <Iconify
                      icon="ic:outline-calendar-today"
                      sx={{
                        color: form[field.name]
                          ? theme.palette.grey[1000]
                          : theme.palette.cmp.bodyRegular,
                      }}
                    />
                  }
                  sx={{
                    width: '340px',
                    height: '48px',
                    transform: 'none',
                    cursor: 'pointer',

                    '.react-datepicker-popper': {
                      marginLeft: '25px',
                    },
                  }}
                  customInputSx={{
                    top: '16px',
                    left: '18px',
                  }}
                  hasError={!!errors[field.name]}
                  errorMsg={errors[field.name] || ''}
                />
              )}

              {field.type === 'arrayField' && (
                <Stack rowGap={4} direction={'column'}>
                  {form[field.name] &&
                    form[field.name].length > 0 &&
                    form[field.name].map((item, index) => {
                      const rowId = `${field.name}-${index}`; // phases-0
                      return (
                        <Stack gap={4} direction={'row'} key={`${rowId}`}>
                          {field?.subFields &&
                            field?.subFields?.length > 0 &&
                            field?.subFields.map((subField) => {
                              const errorPath = `${field.name}.${index}.${subField.name}`; // phases.0.name
                              return (
                                // eslint-disable-next-line react/no-array-index-key
                                <MultiTextFieldLayout key={`${field}-${index}-${subField.name}`}>
                                  <Box>
                                    {subField.type === 'textField' && (
                                      <InputField
                                        key={subField.name}
                                        name={subField.name}
                                        label={subField?.displayName || ''}
                                        placeholder={subField.placeholder}
                                        value={item[subField.name] || ''}
                                        isRequired={subField.isRequired}
                                        isEditMode
                                        characterLimit={subField.characterLimit}
                                        onChange={handleChange}
                                        type={subField.type as Field}
                                        hasError={!!errors[errorPath]}
                                        helperText={errors[errorPath] || ''}
                                        rowId={rowId}
                                        keyName={field.name}
                                      />
                                    )}

                                    {subField.type === 'dateField' && (
                                      <CustomDatePicker
                                        label={subField.displayName}
                                        selectedDate={
                                          item[subField.name]
                                            ? new Date(item[subField.name])
                                            : undefined
                                        }
                                        onChange={(newDate: Date | undefined) => {
                                          handleForm({
                                            keyName: field.name,
                                            value: newDate?.toString(),
                                            name: subField.name,
                                            rowId: `${field.name}-${index}`,
                                          });
                                        }}
                                        isEmpty
                                        placeholder={subField.placeholder}
                                        icon={
                                          <Iconify
                                            icon="ic:outline-calendar-today"
                                            sx={{
                                              color: item[subField.name]
                                                ? theme.palette.grey[1000]
                                                : theme.palette.cmp.bodyRegular,
                                            }}
                                          />
                                        }
                                        sx={{
                                          width: '340px',
                                          height: '48px',
                                          transform: 'none',
                                          cursor: 'pointer',

                                          '.react-datepicker-popper': {
                                            marginLeft: '25px',
                                          },
                                        }}
                                        customInputSx={{
                                          top: '16px',
                                          left: '18px',
                                        }}
                                        hasError={!!errors[errorPath]}
                                        errorMsg={errors[errorPath] || ''}
                                      />
                                    )}
                                  </Box>
                                </MultiTextFieldLayout>
                              );
                            })}
                        </Stack>
                      );
                    })}
                </Stack>
              )}
            </Box>
          </MultiTextFieldLayout>
        ))}
      </DetailsDetailsSection>

      <StickyBox sx={{ zIndex: 1 }}>
        <MultiActionButton
          isAddMode={false}
          isEditMode
          handleSave={handleSave}
          handleCancel={() => {}}
          buttonTitle={'Go'}
          showSaveForLater
          isShowSaveForLaterEnabled
        />
      </StickyBox>
    </Stack>
  );
}
