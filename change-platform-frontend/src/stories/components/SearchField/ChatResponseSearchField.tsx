// components
import { OutlinedButton } from '@/stories/components/Button';
import {
  ChatSearchField,
  IChatSearchField,
} from '@/stories/components/SearchField/ChatSearchField';

// mui
import { Stack, styled, Typography, useTheme } from '@mui/material';

// static
import { formattedMockHeader, programProjectSubHeader } from 'src/_cmp_static';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

export interface ITopFiveProgramsProjects {
  id?: string;
  name?: string;
  programId?: string;
  programName?: string;
  // TODO: fill the level value in useVAChat
  level?: string;
}

export interface IChatLevels {
  id: string;
  name: string;
  level?: string;
}

export interface IChatResponseSearchField extends IChatSearchField {
  handleClick?: (item) => void;
  topFivePrograms?: ITopFiveProgramsProjects[];
  topFiveProjects?: ITopFiveProgramsProjects[];
  topFiveStakeholders?: ITopFiveProgramsProjects[];
  cardCategory?: DiscoverabilityCategory;
  isComparisonStakeholder?: boolean;
  levels?: IChatLevels[];
  isDisabled?: boolean;
}

const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.graph.chip.body,
  lineHeight: theme.newTypography.body.regular.s.lineHeight,
  color: theme.newPalette.texts[20],
}));

export const ChatResponseSearchField = ({
  handleClick,
  topFivePrograms,
  topFiveProjects,
  topFiveStakeholders,
  levels,
  cardCategory,
  handleSearchSelect,
  handleSearchOnChange,
  handleSearchSubmit,
  handleSelectOnSelect,
  options,
  isProgram,
  isProject,
  isStakeholder,
  isCommunication,
  isComparisonStakeholder,
  selectedOptions,
  selectOptions,
  isDisabled,
}: IChatResponseSearchField) => {
  const handleButtonClick = (item) => {
    if (handleClick) {
      handleClick(item);
    }
  };
  const theme = useTheme();
  const topFiveData = isProgram
    ? topFivePrograms
    : isProject
      ? topFiveProjects
      : isComparisonStakeholder
        ? levels && Array.isArray(levels)
          ? levels.filter(
              (level) =>
                level.level === 'level01' || level.level === 'level02' || level.level === 'level03'
            )
          : []
        : isStakeholder &&
            cardCategory !== DiscoverabilityCategory.KEY_THEMES &&
            cardCategory !== DiscoverabilityCategory.KNOW_FEEL_DO
          ? topFiveStakeholders
          : [];

  // const levelThree = levels?.find((level) => level.level === 'level03');
  const levelFour = levels?.find((level) => level.level === 'level04');
  return (
    <Stack direction="column" rowGap={4}>
      <Stack direction="column" rowGap={topFiveData?.length && 2.5}>
        <StyledTypography
          sx={{ fontSize: '18px', minHeight: '30px', fontFamily: 'Graphik', lineHeight: '30px' }}
        >
          {formattedMockHeader(
            isProgram,
            isProject,
            isStakeholder,
            cardCategory,
            levels,
            topFiveData
          )}
        </StyledTypography>
        <Stack direction="row" rowGap={2} columnGap={2} sx={{ flexWrap: 'wrap' }}>
          {cardCategory !== DiscoverabilityCategory.KEY_THEMES &&
            cardCategory !== DiscoverabilityCategory.KNOW_FEEL_DO &&
            topFiveData?.map((item) => (
              <OutlinedButton
                key={`${Math.random()}-${item?.id}`}
                size="small"
                onClick={() => handleButtonClick(item)}
                disabled={isDisabled}
                formatText={false}
                sx={{
                  [theme.breakpoints.up('xl')]: {
                    padding: theme.spacing(1.5, 2.5),
                    height: '48px',
                    ...theme.vaTypography.button.l,
                  },
                  [theme.breakpoints.down('xl')]: {
                    padding: theme.spacing(1.25, 3.25),
                    height: '48px',
                    ...theme.vaTypography.button.m,
                  },
                  display: 'inline-block',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap',
                  justifyContent: 'flex-start',
                  borderRadius: '100px',
                }}
              >
                <Typography
                  sx={{
                    fontSize: '18px',
                    lineHeight: '120%',
                    height: '30px',
                    fontFamily: 'Graphik',
                  }}
                >
                  {isComparisonStakeholder
                    ? `${
                        item?.level === 'level01'
                          ? 'Level 1'
                          : item?.level === 'level02'
                            ? 'Level 2'
                            : item?.level === 'level03'
                              ? 'Level 3'
                              : item?.level === 'level04'
                                ? 'Level 4'
                                : ''
                      } (${item?.name})`
                    : `${item?.name}`}
                </Typography>
              </OutlinedButton>
            ))}
        </Stack>
      </Stack>

      {isComparisonStakeholder ? (
        <Stack direction="column" rowGap={2.5}>
          {isComparisonStakeholder && (
            <StyledTypography>
              {` Or, if you want to compare Level 4 (${levelFour?.name}) stakeholders, select the
              project of interest below.`}
            </StyledTypography>
          )}
          <ChatSearchField
            handleSearchOnChange={handleSearchOnChange}
            handleSearchSelect={handleSearchSelect}
            handleSearchSubmit={handleSearchSubmit}
            handleSelectOnSelect={handleSelectOnSelect}
            options={options}
            isProgram={isProgram}
            isProject={isProject}
            isStakeholder={isStakeholder}
            isComparisonStakeholder={isComparisonStakeholder}
            isCommunication={isCommunication}
            selectedOptions={selectedOptions}
            selectOptions={selectOptions}
            isDisabled={isDisabled}
            cardCategory={cardCategory}
          />
        </Stack>
      ) : (
        <Stack direction="column" rowGap={2.5}>
          {topFiveData && topFiveData.length > 0 && (
            <StyledTypography>
              {isProgram
                ? programProjectSubHeader.program
                : isProject
                  ? programProjectSubHeader.project
                  : isStakeholder
                    ? programProjectSubHeader.stakeholder
                    : ''}
            </StyledTypography>
          )}
          <ChatSearchField
            handleSearchOnChange={handleSearchOnChange}
            handleSearchSelect={handleSearchSelect}
            handleSearchSubmit={handleSearchSubmit}
            handleSelectOnSelect={handleSelectOnSelect}
            options={options}
            isProgram={isProgram}
            isProject={isProject}
            isStakeholder={isStakeholder}
            isCommunication={isCommunication}
            selectedOptions={selectedOptions}
            selectOptions={selectOptions}
            isDisabled={isDisabled}
            cardCategory={cardCategory}
          />
        </Stack>
      )}
    </Stack>
  );
};
