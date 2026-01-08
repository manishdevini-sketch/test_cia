// react
import React, { ChangeEvent } from 'react';

// mui
import { Box } from '@mui/material';

// types
import { Project } from 'src/validator/project';

// utils
import { ErrorsInterface } from 'src/utils/validate';

// stories
import WorkstreamMultiFields, {
  IDataFields,
} from '@/[programId]/cmp-my-projects/(project-form)/(workstream-form)/WorkstreamMultiFields';
import { CustomDivider } from 'src/stories/components/CustomDivider';
import { FilledButton } from 'src/stories/components/Button';

//  --------------------------------------------------------------------

export interface IFieldSet {
  id?: string;
  name?: string;
  identityLead?: string | null | undefined;
}

interface IWorkstream {
  isEditMode: boolean;
  data: IDataFields;
  form: Project;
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
  errors?: ErrorsInterface;
}

const Workstream = ({
  form,
  data,
  isEditMode,
  onChange,
  onDelete,
  onDuplicate,
  onAdd,
  errors,
}: IWorkstream) => {
  const handleAddWorkstream = (key: string) => {
    onAdd(key, {
      name: '',
      identityLead: '',
    });
  };

  // generating unique key
  let idCounter = 0;

  function generateUniqueId() {
    // eslint-disable-next-line no-plusplus
    return `id-${idCounter++}`;
  }

  return (
    <Box>
      {form.workstreams &&
        form.workstreams.map((el, index) => (
          <Box key={generateUniqueId()}>
            {index !== 0 && (
              <Box sx={{ marginTop: 4, marginBottom: 4 }}>
                <CustomDivider sx={{ backgroundSize: '8px 8px' }} />
              </Box>
            )}
            <WorkstreamMultiFields
              isEditMode={isEditMode}
              keyName={data.workstream.keyName as string}
              data={data as IDataFields}
              form={{ ...el, identityLead: el.identityLead ?? '' }}
              rowId={`${data.workstream.keyName}-${index}`}
              onChange={onChange}
              onDelete={onDelete}
              onDuplicate={onDuplicate}
              errors={errors}
            />
          </Box>
        ))}

      <Box mt={3}>
        <FilledButton
          icon={'ep:plus'}
          onClick={() => handleAddWorkstream(data.workstream.keyName as string)}
          iconSx={{ width: '18px', height: '18px' }}
          sx={{
            height: '34px',
            width: '171px',
            fontSize: '14px',
            padding: 0,
            textTransform: 'unset',
            ':focus': {
              border: 'none',
            },
          }}
        >
          Add workstream
        </FilledButton>
      </Box>
    </Box>
  );
};

export default Workstream;
