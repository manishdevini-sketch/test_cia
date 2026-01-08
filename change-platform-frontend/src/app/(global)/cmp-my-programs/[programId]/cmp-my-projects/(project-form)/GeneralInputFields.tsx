// react
import { ChangeEvent } from 'react';

// mui
import { Box } from '@mui/material';

// types
import { Field } from 'src/constants/projects';
import { ProgramData } from 'src/validator/program';
import { Project } from 'src/validator/project';

// components
import InputField from 'src/stories/components/InputField/InputField';
import MultiTextFieldLayout from 'src/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';

// utils
import { mapErrorFromCode } from 'src/utils/mapError';
import { ErrorsInterface } from 'src/utils/validate';

export type TFields = {
  name: string;
  displayName: string;
  placeholder?: string;
  isRequired: boolean;
  characterLimit?: number;
  type: Field;
  width?: number;
  height?: number;
  fontSize?: number;
};

export interface IHandleForm {
  value: number | string | Date | string[] | undefined;
  name: string;
  keyName?: string;
  rowId?: string;
  subRowId?: string;
  subKeyName?: string;
  id?: string;
}

export interface IGeneralInputFields {
  textFields: TFields[];
  textArea: TFields;
}

export interface IGeneralInputProps {
  isEditMode: boolean;
  data: IGeneralInputFields;
  form: Project | ProgramData;
  isErrorFree?: boolean;
  isDraft?: boolean;
  errors?: ErrorsInterface;
  onChange: (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => void;
  errorCode?: number;
  projProgFlag?: string;
}

const GeneralInputFields = ({
  data,
  form,
  isEditMode,
  isErrorFree,
  isDraft,
  onChange,
  errors,
  errorCode,
  projProgFlag,
}: IGeneralInputProps) => {
  const { textFields, textArea } = data;
  const TITLE_MAX_CHARS = 240;
  const DESCRIPTION_MAX_CHARS = 2000;

  return (
    <Box mt={5} pb={12}>
      <MultiTextFieldLayout>
        {textFields.map((el) => (
          <InputField
            key={el.name}
            name={el.name}
            label={el.displayName}
            placeholder={el.placeholder}
            value={form[el.name] as string}
            isRequired={el.isRequired}
            isEditMode={isEditMode}
            characterLimit={el.characterLimit}
            onChange={onChange}
            type={el.type}
            width={el.width}
            height={el.height}
            fontSize={el.fontSize}
            hasError={!!errors?.[el.name] || (errorCode ? errorCode === 1 : false)}
            helperText={
              errorCode && errorCode === 1 && projProgFlag
                ? mapErrorFromCode(errorCode, projProgFlag)
                : ((!isErrorFree || !isDraft) && errors?.[el.name]) || ''
            }
            inputProps={{
              maxLength: el.characterLimit || TITLE_MAX_CHARS,
              style: {
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              },
              onInput: onChange,
            }}
            charLimitSx={{
              mb: 3,
              top: 'unset',
              position:
                errors?.[el.name] || (errorCode && errorCode === 1) ? 'absolute' : 'relative',
            }}
            errorIconSx={{
              top: '16px',
              right: '15px',
              width: '35px',
              height: '35px',
            }}
          />
        ))}
      </MultiTextFieldLayout>
      <MultiTextFieldLayout>
        <InputField
          rows={3}
          minRows={3}
          maxRows={3}
          name={textArea.name}
          label={textArea.displayName}
          isRequired={textArea.isRequired}
          placeholder={textArea.placeholder}
          multiline
          characterLimit={textArea.characterLimit}
          value={form[textArea.name] || ''}
          type={textArea.type}
          onChange={onChange}
          isEditMode={isEditMode}
          width={textArea.width}
          height={textArea.height}
          fontSize={textArea.fontSize}
          hasError={!!errors?.[textArea.name]}
          helperText={errors?.[textArea.name]}
          charLimitSx={{
            top: 'unset',
          }}
          errorIconSx={{
            top: '45px',
            right: '20px',
            width: '40px',
            height: '40px',
          }}
          inputProps={{
            maxLength: textArea.characterLimit || DESCRIPTION_MAX_CHARS,
            style: {
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              paddingTop: 0,
              paddingBottom: 0,
            },
            onInput: onChange,
          }}
        />
      </MultiTextFieldLayout>
    </Box>
  );
};

export default GeneralInputFields;
