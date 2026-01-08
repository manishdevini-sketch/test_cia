'use client';

// react
import { ChangeEvent, useState, MouseEvent } from 'react';

// lodash
import startCase from 'lodash/startCase';

// mui
import { Box, useTheme } from '@mui/material';

// components
import MultiTextFieldLayout from 'src/stories/components/MultiTextFieldLayout/MultiTextFieldLayout';
import { TFields } from '@/[programId]/cmp-my-projects/(project-form)/GeneralInputFields';

// stories
import InputField from 'src/stories/components/InputField/InputField';
import ThreeDotsDropdown from 'src/stories/components/DropdownButton/ThreeDotsDropdown';

// types
import { IFieldSet } from '@/[programId]/cmp-my-projects/(project-form)/(workstream-form)/Workstream';

// utils
import { ErrorsInterface } from 'src/utils/validate';

// mock
import { projectMenuActions } from 'src/_cmp_mock';

// layout
import FlexBoxLayout from 'src/layouts/FlexBoxLayout';

//  --------------------------------------------------------------------

const DELETE = 'delete';
const WORKSTREAM_CHARACTER_LIMIT = 240;

interface IWorkstream {
  id?: string;
  keyName?: string;
  name: string;
  label: string;
  placeholder?: string;
  isRequired: boolean;
  characterLimit: number;
  type: string;
}

export interface IDataFields {
  workstream: IWorkstream;
  identityLead: TFields;
}
export interface IMultiField {
  isEditMode: boolean;
  data: IDataFields;
  form: IFieldSet;
  onChange: (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => void;
  onDelete: (rowId: string, key: string) => void;
  onDuplicate: (rowId: string, key: string) => void;
  keyName: string;
  rowId: string;
  errors?: ErrorsInterface;
}

const WorkstreamMultiFields = ({
  isEditMode,
  data,
  form,
  rowId,
  errors,
  onChange,
  keyName,
  onDelete,
  onDuplicate,
}: IMultiField) => {
  const { workstream, identityLead } = data;
  const theme = useTheme();

  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleSelectOption = (e: MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLInputElement;

    if (target.innerHTML === startCase(DELETE)) {
      onDelete(rowId, keyName);
    } else {
      onDuplicate(rowId, keyName);
    }

    handleClose();
  };

  const rowIdPath = rowId.replace('-', '.');
  const errorWorkstreamName = `${rowIdPath}.${workstream.name}`;
  const errorIdentityLead = `${rowIdPath}.${identityLead.name}`;

  return (
    <Box>
      <FlexBoxLayout>
        <MultiTextFieldLayout>
          <InputField
            isEditMode={isEditMode}
            onChange={onChange}
            label={workstream.label}
            isRequired={workstream.isRequired}
            placeholder={workstream.placeholder}
            rowId={rowId}
            name={workstream.name}
            value={form.name || ''}
            characterLimit={WORKSTREAM_CHARACTER_LIMIT}
            keyName={keyName}
            hasError={!!errors?.[errorWorkstreamName]}
            helperText={errors?.[errorWorkstreamName] ?? undefined}
            errorIconSx={{
              top: theme.spacing(1.5),
            }}
          />

          <InputField
            isEditMode={isEditMode}
            keyName={keyName}
            rowId={rowId}
            name={identityLead.name}
            label={identityLead.displayName}
            placeholder={identityLead.placeholder}
            isRequired={identityLead?.isRequired}
            value={form.identityLead}
            characterLimit={WORKSTREAM_CHARACTER_LIMIT}
            onChange={onChange}
            hasError={!!errors?.[errorIdentityLead]}
            errorMessage={errors?.[errorIdentityLead] ?? undefined}
            errorIconSx={{
              top: theme.spacing(1.5),
            }}
          />
        </MultiTextFieldLayout>
        <Box
          sx={{
            cursor: 'pointer',
            marginBottom: 6,
          }}
        >
          <ThreeDotsDropdown
            anchorEl={anchorEl}
            open={open}
            handleClose={handleClose}
            options={projectMenuActions}
            handleClick={(e: MouseEvent<HTMLElement>) => setAnchorEl(e.currentTarget)}
            handleSelectOption={handleSelectOption}
          />
        </Box>
      </FlexBoxLayout>
    </Box>
  );
};

export default WorkstreamMultiFields;
