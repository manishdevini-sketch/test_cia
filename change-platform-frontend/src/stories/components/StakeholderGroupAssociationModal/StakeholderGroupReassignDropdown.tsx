'use client';

// @mui
import { Stack, styled, Typography, useTheme } from '@mui/material';

// types
import { IOption } from 'src/@types/option';

// components
import { SelectComponent } from 'src/stories/components/Select/Select';

// static
import { stakeholderGroup } from 'src/_cmp_static/_validation_modal';

type SHGReassignModalProps = {
  hasError?: boolean;
  errorMessage?: string;
  header: string;
  shgName: string;
  options: IOption[];
  selectedOptions: string[];
  setSelectedOptions: (value: string[]) => void;
  clearField?: () => void;
};

const StyledHeader = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.title.h4,
}));

const StyledSubHeader = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.title.h5,
  marginBottom: theme.spacing(4),
}));

const StyledWrapper = styled(Stack)(({ theme }) => ({
  minHeight: '397px',
  maxHeight: '397px',
  backgroundColor: theme.newPalette.common.white,
  borderRadius: theme.spacing(2),
  padding: theme.spacing(3),
  '.MuiFormControl-root': {
    width: '100%',
  },
}));

const StakeholderGroupReassignDropdown = ({
  hasError,
  errorMessage,
  header,
  shgName,
  options,
  selectedOptions,
  setSelectedOptions,
  clearField,
}: SHGReassignModalProps) => {
  const handleSelect = (value: string[]) => {
    setSelectedOptions(value);
    if (clearField) clearField();
  };

  const theme = useTheme();

  return (
    <StyledWrapper rowGap={1.5}>
      <StyledHeader>{header}</StyledHeader>
      <StyledSubHeader>{shgName}</StyledSubHeader>
      <SelectComponent
        inputLabel={'Select option'}
        enableTooltip
        height={48}
        isEditMode
        isRequired
        multiple={false}
        onSelect={handleSelect}
        options={options}
        showSearchBar
        titleText={stakeholderGroup.reassign}
        value={selectedOptions}
        width={375}
        showClearButton
        hasError={hasError}
        errorMessage={errorMessage}
        titleSxProps={{ marginLeft: theme.spacing(0.5) }}
        placeholder={'Search option name'}
        searchBoxWidth={'auto'}
      />
    </StyledWrapper>
  );
};

export default StakeholderGroupReassignDropdown;
