'use client';

// mui
import { Grid, IconButton, useTheme } from '@mui/material';

// components
import { SelectComponent } from 'src/stories/components/Select/Select';
import { CustomDivider } from 'src/stories/components/CustomDivider';
import { FilledButton } from 'src/stories/components/Button';

// icon
import CloseIcon from 'src/icons/closeIcon';

// types
import { IStakeholderAndPerception } from 'src/@types/changeImpact';
import { SelectOptionInterface } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/PageConfiguration';

// auth
import RoleBasedGuard from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess } from 'src/auth/role-access-groups';
import {
  ErrorsInterface,
  IHandleForm,
} from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/[impactId]/page';

interface SelectRowFormProps {
  optionConfig: string[] | SelectOptionInterface[] | undefined;
  defaultValues?: IStakeholderAndPerception[] | undefined;
  isEditMode?: boolean;
  errors?: ErrorsInterface;
  keyName?: string;
  onFormChange?: ({ keyName, value, name, rowId, subRowId, subKeyName }: IHandleForm) => void;
  onAdd?: (key: string, item: Record<string, unknown>) => void;
  onDelete?: (key: string, index: number) => void;
}

interface SelectRowProps {
  showDivider?: boolean;
  showRemove?: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  data: any;
  onDelete: () => void;
  isEditMode?: boolean;
  rowId: string;
  errors: ErrorsInterface;
  optionConfig: string[] | SelectOptionInterface[] | undefined;
  onChange?: (selected: string[], name: string) => void;
}

const SelectRow = ({
  onDelete,
  showDivider,
  showRemove,
  onChange,
  data,
  isEditMode,
  optionConfig,
  errors,
  rowId,
}: SelectRowProps) => {
  const handleChange = (key, selected) => {
    onChange?.(selected[0], key);
  };

  return (
    <Grid item xs={12}>
      <Grid container direction="row" justifyContent={'space-between'}>
        {optionConfig &&
          optionConfig.map((config, index) => {
            const rowIdPath = rowId.replace('-', '.');
            const errorPath = `${rowIdPath}.${config.column}`;

            return (
              // TODO: Fix array index as key
              // eslint-disable-next-line react/no-array-index-key
              <Grid key={`${config}-${index}`} item xs={4}>
                <SelectComponent
                  titleText={config.title}
                  multiple={false}
                  options={config.selectOptions}
                  isEditMode={isEditMode}
                  value={data[config.column]}
                  onSelect={(selected) => handleChange(config.column, selected)}
                  hasError={!!errors?.[errorPath]}
                  statusMode={config.statusSelect || false}
                  width={232}
                  height={48}
                  enableTooltip
                />
              </Grid>
            );
          })}
        <Grid
          item
          xs={1}
          sx={{ display: 'grid', alignContent: 'center', justifyContent: 'flex-end' }}
        >
          {showRemove && isEditMode && (
            <IconButton sx={{ width: '24px', height: '24px' }} onClick={onDelete}>
              <CloseIcon />
            </IconButton>
          )}
        </Grid>
      </Grid>

      {showDivider && <CustomDivider />}
    </Grid>
  );
};

function SelectRowForm({
  isEditMode,
  defaultValues,
  optionConfig,
  errors,
  keyName,
  onFormChange,
  onAdd,
  onDelete,
}: SelectRowFormProps) {
  const theme = useTheme();

  const handleAdd = () => {
    if (onAdd && keyName) {
      onAdd(keyName, { id: '', perceptionOfChange: '' });
    }
  };

  const handleDelete = (index: number) => {
    if (onDelete && keyName) {
      onDelete(keyName, index);
    }
  };

  const handleChange = (value: string[], name: string, rowId: string) => {
    if (onFormChange) {
      onFormChange({
        keyName,
        value,
        name,
        rowId,
      });
    }
  };
  // for generating unique id
  let idCounter = 0;

  function generateUniqueId() {
    // eslint-disable-next-line no-plusplus
    return `id-${idCounter++}`;
  }

  return (
    <Grid container className="test">
      {Array.isArray(defaultValues) &&
        defaultValues.length > 0 &&
        defaultValues.map((val, index) => {
          const rowId = `${keyName}-${index}`;
          return (
            <SelectRow
              // TODO: fix linting error array index as key
              // eslint-disable-next-line react/no-array-index-key
              key={generateUniqueId()}
              isEditMode={isEditMode}
              onDelete={() => handleDelete(index)}
              showDivider={defaultValues.length - 1 !== index || isEditMode}
              showRemove={defaultValues.length > 1 && isEditMode}
              data={val}
              onChange={(value, name) => handleChange(value, name, rowId)}
              optionConfig={optionConfig}
              errors={errors ?? {}}
              rowId={rowId}
            />
          );
        })}

      <Grid item xs={12} justifyContent={'flex-end'} display={'flex'}>
        {Array.isArray(defaultValues) && defaultValues.length > 0 && isEditMode && (
          <RoleBasedGuard allowedRoles={ProjectEditorAccess}>
            <FilledButton
              icon={'ep:plus'}
              onClick={handleAdd}
              iconSx={{ width: '10.5px', height: '10.5px' }}
              sx={{
                ...theme.typography.filledButtonText,
                textTransform: 'none',
              }}
              size={'small'}
            >
              Add stakeholder group
            </FilledButton>
          </RoleBasedGuard>
        )}
      </Grid>
    </Grid>
  );
}

export default SelectRowForm;
