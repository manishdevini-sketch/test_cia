// react
import React, { ChangeEvent } from 'react';

// mui
import { Box, SxProps } from '@mui/material';

// stories
import { FilledButton } from 'src/stories/components/Button';
import { CustomDivider } from 'src/stories/components/CustomDivider/CustomDivider';

// types
import { Project } from 'src/validator/project';
import { ProgramData } from 'src/validator/program';

// utils
import { ErrorsInterface } from 'src/utils/validate';

// components
import PhaseMultiFields, {
  IPhaseFields,
} from '@/[programId]/cmp-my-projects/(project-form)/(phase-form)/PhaseMultiFields';
import {
  IHandleForm,
  IHandleNested,
} from '@/[programId]/cmp-my-projects/(project-form)/ProjectForm';

//  --------------------------------------------------------------------

interface IPhase {
  isEditMode: boolean;
  form: Project | ProgramData;
  data: IPhaseFields;
  onChange: (
    e: ChangeEvent<HTMLInputElement>,
    keyName?: string,
    rowId?: string,
    subRowId?: string,
    subKeyName?: string
  ) => void;
  onDelete: (rowId: string, key: string) => void;
  onDuplicate: (rowId: string, key: string) => void;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onAdd: (key: string, item: Record<string, any>) => void;
  onAddMilestone: ({ key, rowId, subKeyName }: IHandleNested) => void;
  onCalendarChange: ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => void;
  dividerSx?: SxProps;
  isDraft?: boolean;
  isErrorFree?: boolean;
  isSinglePhase?: boolean;
  containsDuplicate?: boolean[];
  containsMilestoneDuplicate?: boolean[][];
  errors?: ErrorsInterface;
}

const Phase = ({
  isEditMode,
  form,
  data,
  onChange,
  onDelete,
  onDuplicate,
  onAdd,
  onAddMilestone,
  onCalendarChange,
  dividerSx,
  isDraft,
  isErrorFree,
  isSinglePhase,
  containsDuplicate,
  containsMilestoneDuplicate,
  errors,
}: IPhase) => {
  const handleAddPhase = (key: string) => {
    onAdd(key, {
      name: '',
      startDate: '',
      endDate: '',
      milestones: [],
    });
  };
  // Generates unique ID for key
  let idCounter = 0;

  function generateUniqueId() {
    return `id-${idCounter++}`;
  }

  return (
    <Box>
      {form.phases &&
        form.phases.map((el, index) => (
          // eslint-disable-next-line react/no-array-index-key
          <Box key={generateUniqueId()}>
            {index !== 0 && (
              <Box sx={{ marginTop: 4, marginBottom: 4, ...dividerSx }}>
                <CustomDivider sx={{ backgroundSize: '8px 8px' }} />
              </Box>
            )}
            <PhaseMultiFields
              isEditMode={isEditMode}
              keyName={data.phase.keyName as string}
              form={el}
              index={index}
              data={data}
              rowId={`${data.phase.keyName}-${index}`}
              onChange={onChange}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
              onAddMilestone={onAddMilestone}
              onCalendarChange={onCalendarChange}
              isDraft={isDraft}
              isErrorFree={isErrorFree}
              isSinglePhase={isSinglePhase}
              containsDuplicate={containsDuplicate}
              containsMilestoneDuplicate={containsMilestoneDuplicate}
              errors={errors}
            />
          </Box>
        ))}
      <Box sx={{ marginTop: 2, marginBottom: 2, ...dividerSx }}>
        <CustomDivider sx={{ backgroundSize: '8px 8px', marginLeft: '1%' }} />
      </Box>
      <Box mt={2}>
        <FilledButton
          size="small"
          icon={'ep:plus'}
          onClick={() => handleAddPhase(data.phase.keyName as string)}
          sx={{
            height: '34px',
            width: '130px',
            textTransform: 'unset',
          }}
        >
          Add phase
        </FilledButton>
      </Box>
    </Box>
  );
};

export default Phase;
