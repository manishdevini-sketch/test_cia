// react
import { ChangeEvent, FormEvent } from 'react';

// components
import { IOption, Search } from '@/stories/components/Search/Search';
import { SelectComponent } from '@/stories/components/Select/Select';

// mui
import { Stack, styled, Typography, useTheme } from '@mui/material';

// @types
import { IOption as OptionProps } from 'src/@types/option';
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

export interface IChatSearchField {
  options?: IOption[];
  isProgram?: boolean;
  cardCategory?: DiscoverabilityCategory;
  isProject?: boolean;
  isStakeholder?: boolean;
  isCommunication?: boolean;
  isComparisonStakeholder?: boolean;
  handleSearchSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  handleSearchOnChange?: (event: ChangeEvent<HTMLInputElement>) => void;
  handleSearchSelect?: (selection: {
    value: string;
    programName?: string;
    programId?: string;
    projectId?: string;
    stakehodlerId?: string;
  }) => void;
  handleSelectOnSelect?: (value: string[]) => void;
  selectedOptions?: string[];
  selectOptions?: OptionProps[];
  isDisabled?: boolean;
}

const StyledWrapper = styled(Stack)(({ theme }) => ({
  backgroundColor: theme.newPalette.surface[97],
  borderRadius: theme.spacing(2),
  padding: theme.spacing(3),
  minWidth: 446,
}));

export const ChatSearchField = ({
  handleSearchSelect,
  handleSearchOnChange,
  handleSearchSubmit,
  handleSelectOnSelect,
  options,
  isProgram,
  isProject,
  isStakeholder,
  isComparisonStakeholder,
  isCommunication,
  selectedOptions,
  selectOptions,
  isDisabled,
  cardCategory,
}: IChatSearchField) => {
  const theme = useTheme();

  const programProjectWidth = isProgram || isProject ? 446 : 676;

  let searchTitle;
  let placeholder;
  if (isProgram) {
    searchTitle = 'Program name';
    placeholder = 'Search by program name';
  } else if (
    isProject ||
    (isComparisonStakeholder &&
      cardCategory !== DiscoverabilityCategory.KEY_THEMES &&
      cardCategory !== DiscoverabilityCategory.KNOW_FEEL_DO)
  ) {
    searchTitle = 'Project name';
    placeholder = 'Search by project name';
  } else {
    searchTitle = 'Stakeholder name';
    placeholder = 'Search by stakeholder name';
  }
  return (
    <StyledWrapper direction="row" columnGap={2.5} sx={{ width: programProjectWidth }}>
      {isStakeholder && !isComparisonStakeholder && (
        <SelectComponent
          cardCategory={cardCategory}
          enableTooltip
          isEditMode
          multiple={false}
          onSelect={handleSelectOnSelect}
          titleText="Level"
          value={selectedOptions || []}
          options={selectOptions || []}
          height={48}
          width={210}
          titleSxProps={{ marginLeft: theme.spacing(1.5) }}
          isDisabled={isDisabled}
          onMouseDown={(e) => e.stopPropagation()}
        />
      )}
      <Stack direction="column" rowGap={0.5}>
        <Typography
          sx={{
            marginLeft: theme.spacing(1.5),
            ...theme.newTypography.label.medium.s,
            color: theme.newPalette.texts[35],
          }}
        >
          {searchTitle}
        </Typography>
        <Search
          isDiscoverabilitySearch
          onChange={handleSearchOnChange}
          onSubmit={handleSearchSubmit}
          options={options}
          placeholder={placeholder}
          isProgram={isProgram}
          isProject={isProject}
          isStakeholder={isStakeholder}
          isComparisonStakeholder={isComparisonStakeholder}
          isCommunication={isCommunication}
          onSelect={handleSearchSelect}
          inputSx={{ height: 48 }}
          searchBoxWidth={'398px'}
          isChatMetrics
          disabled={isDisabled}
        />
      </Stack>
    </StyledWrapper>
  );
};
