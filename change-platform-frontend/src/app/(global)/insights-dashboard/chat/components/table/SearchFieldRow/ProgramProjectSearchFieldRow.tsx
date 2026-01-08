'use client';

// react
import { useEffect, useState } from 'react';

// redux
import { VaChatAccessDimension, VaChatCategory } from 'src/redux/slices/cid';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';

// hooks
import useVAChat from 'src/hooks/useVAChat';

// components
import { IOption } from '@/stories/components/Search/Search';
import { ChatResponseSearchField } from '@/stories/components/SearchField';
import { IChatResponseSearchField } from '@/stories/components/SearchField/ChatResponseSearchField';
import { NoComparisonTable } from '@/app/(global)/insights-dashboard/chat/NoComparisonTable';
import { OutlinedButton } from 'src/stories/components/Button';

// mui
import { Box, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';

// @types
import { CHAT_ROLES, UIChatMessage } from 'src/@types/paretosChat';

// util
import { formattedPrompt } from '@/app/(global)/insights-dashboard/chat/components/table/SearchFieldRow/formattedPromptUtil';

// constants
import { DiscoverabilityCategory } from 'src/constants/insightsDashboard';

// static
import { NO_DATA_PILLS, noDataResponse } from 'src/_cmp_static/_cmp_chat';
import { getAccessDimensionType, getDiscoverabilityType } from 'src/utils/utils';

interface IChatSearchField extends IChatResponseSearchField {
  programProjectList?: IOption[];
  cardCategory?: DiscoverabilityCategory;
  isResponseDisabled?: boolean;
  onNodatapillClick?: (chip: string) => void;
  onPrompt?: () => void;
}

export const ProgramProjectSearchFieldRow = ({
  programProjectList,
  cardCategory,
  isProgram,
  isProject,
  isStakeholder,
  isComparisonStakeholder,
  topFivePrograms,
  topFiveProjects,
  topFiveStakeholders,
  levels,
  isResponseDisabled,
  onNodatapillClick,
  onPrompt,
}: IChatSearchField) => {
  const theme = useTheme();
  const appInsightSessionData = useSelector((state: TRootState) => state.sessionAppInsight);
  const { sessionId } = appInsightSessionData.appInsightSession;
  const { append, isLoading } = useVAChat(sessionId);

  const levelOptions = levels
    ? levels.map((item) => ({ id: item?.id, name: item?.name, value: item?.name })) || []
    : [];

  const defaultSelectedOption = levelOptions?.[3]?.value ? [levelOptions[3].value] : [];

  // Filter programProjectList based on the default selected option
  const defaultFilteredOptions = isComparisonStakeholder
    ? programProjectList
    : programProjectList?.filter((ppl) => ppl.level === defaultSelectedOption[0]);
  const [selectedOptions, setSelectedOptions] = useState<string[]>(defaultSelectedOption);
  const [options, setOptions] = useState(defaultFilteredOptions);
  const [isDisabled, setIsDisabled] = useState<boolean>(false);
  const isXLUp = useMediaQuery(theme.breakpoints.up('xl'));

  const handleSelectOnSelect = (value: string[]) => {
    setSelectedOptions(value);
    setOptions(programProjectList?.filter((ppl) => ppl.level === value[0]));
  };

  useEffect(() => {
    if (isResponseDisabled) {
      setIsDisabled(isResponseDisabled);
    } else {
      setIsDisabled(false);
    }
  }, [isResponseDisabled]);

  const getLevelNumber = (level) => {
    switch (level) {
      case 'level01':
        return 1;
      case 'level02':
        return 2;
      case 'level03':
        return 3;
      case 'level04':
        return 4;
      case 'level05':
        return 5;
      default:
        return 0;
    }
  };

  const handleButtonClick = (item) => {
    const levelNumberList = levels?.find((i) => i.name === item.level);
    const levelValidation = isComparisonStakeholder ? item.level : levelNumberList?.level;
    const levelNumber = getLevelNumber(levelValidation);
    const prompt = formattedPrompt(
      item.name,
      item.programName,
      isProgram,
      isProject,
      cardCategory,
      isStakeholder,
      item.level,
      levelNumber
    );

    let level = {};
    if (isStakeholder && !isComparisonStakeholder) {
      level = { level: 3 };
    } else if (isComparisonStakeholder) {
      level = { level: levelNumber };
    }

    const message: UIChatMessage = {
      id: crypto.randomUUID(),
      sessionId,
      createdAt: new Date(),
      content: prompt,
      role: CHAT_ROLES.USER,
      vaChatRequest: {
        ...level,
        dimensionId:
          !isComparisonStakeholder && cardCategory !== DiscoverabilityCategory.COMPARISON
            ? item.id
            : '',
        query: prompt,
        queryCategory: getDiscoverabilityType(cardCategory!)!,
        accessDimension: getAccessDimensionType(isProgram!, isProject!, isStakeholder!),
      },
    };
    append(message);
    setIsDisabled(true);
    if (onPrompt) onPrompt();
  };

  const handleOnSelect = ({
    value,
    programName,
    level,
    programId,
    projectId,
    stakehodlerId,
    projectName,
  }: {
    value: string;
    programName?: string;
    level?: string;
    programId?: string;
    projectId?: string;
    stakehodlerId?: string;
    projectName?: string;
  }) => {
    if (isLoading) return;

    let levelNumber = 4; // by default let levelNumber be 4 as per requirement.;

    if (!isComparisonStakeholder) {
      const levelNumberList = levels?.find((item) => item.name === selectedOptions[0]);
      levelNumber = getLevelNumber(levelNumberList?.level);
    }

    const prompt = formattedPrompt(
      value,
      programName,
      isProgram,
      isProject,
      cardCategory,
      isStakeholder,
      level,
      levelNumber,
      projectName
    );

    let dimensionId: string | undefined = '';
    if (!isComparisonStakeholder && cardCategory !== DiscoverabilityCategory.COMPARISON) {
      if (isProgram) {
        dimensionId = programId;
      } else if (isProject || isComparisonStakeholder) {
        dimensionId = projectId;
      } else {
        dimensionId = stakehodlerId;
      }
    } else if (isComparisonStakeholder && cardCategory === DiscoverabilityCategory.COMPARISON) {
      dimensionId = projectId;
    }

    let levellist = isStakeholder ? { level: levelNumber } : {};

    let levelInfo =
      cardCategory === DiscoverabilityCategory.KNOW_FEEL_DO ||
      cardCategory === DiscoverabilityCategory.KEY_THEMES
        ? {
            ...levellist,
            programId,
            programName,
            projectId,
            projectName,
          }
        : levellist;
    const message: UIChatMessage = {
      id: crypto.randomUUID(),
      sessionId,
      createdAt: new Date(),
      content: prompt,

      role: CHAT_ROLES.USER,
      vaChatRequest: {
        dimensionId,
        query: prompt,
        queryCategory: getDiscoverabilityType(cardCategory!) ?? VaChatCategory.OPEN_CHAT,
        accessDimension: getAccessDimensionType(isProgram!, isProject!, isStakeholder!),
        ...levelInfo,
      },
    };
    append(message);
    setIsDisabled(true);
    if (onPrompt) onPrompt();
  };

  const isNoProgramData =
    (topFivePrograms === undefined || topFivePrograms === null) &&
    (topFivePrograms ?? []).length === 0;

  const isNoProjectData =
    (topFiveProjects === undefined || topFiveProjects === null) &&
    (topFiveProjects ?? []).length === 0;

  const isNoStakeholderData =
    (topFiveStakeholders === undefined || topFiveStakeholders === null) &&
    (topFiveStakeholders ?? []).length === 0;

  const isNoDataList =
    programProjectList?.length === 0 ||
    programProjectList === undefined ||
    programProjectList === null;

  const isNoData = isNoProgramData && isNoProjectData && isNoStakeholderData && isNoDataList;
  return isNoData && !isComparisonStakeholder ? (
    <>
      <Box sx={{ marginBottom: theme.spacing(4) }}>
        <NoComparisonTable isNODiscoverabilityData={isNoData} />
        <Typography
          sx={{
            ...theme.vaTypography.bodyM.regular,
            color: theme.newPalette.texts[20],
            marginTop: theme.spacing(4),
          }}
        >
          {noDataResponse}
        </Typography>
      </Box>
      <Stack
        direction={'row'}
        flexWrap={'wrap'}
        columnGap={isXLUp ? 2 : 1.5}
        rowGap={isXLUp ? 2 : 1.5}
        sx={{
          width: '100%',
          marginTop: isXLUp ? theme.spacing(4) : 3.5,
        }}
      >
        {NO_DATA_PILLS.map((chip, index) => (
          <OutlinedButton
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            formatText={false}
            sx={{
              [theme.breakpoints.up('xl')]: {
                padding: theme.spacing(1.5, 2.5),
                ...theme.vaTypography.button.l,
              },
              [theme.breakpoints.down('xl')]: {
                padding: theme.spacing(1.25, 3.25),
                ...theme.vaTypography.button.m,
              },
              display: 'inline-block',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              justifyContent: 'flex-start',
              flexWrap: 'wrap',
              borderRadius: '100px',
              borderColor: theme.palette.cmp.stroke60Bright,
            }}
            onClick={() => {
              if (onNodatapillClick) onNodatapillClick(chip);
            }}
            disabled={isResponseDisabled}
          >
            {chip}
          </OutlinedButton>
        ))}
      </Stack>
    </>
  ) : (
    <ChatResponseSearchField
      handleClick={handleButtonClick}
      isProgram={isProgram}
      isProject={isProject}
      isStakeholder={isStakeholder}
      options={options}
      handleSearchSubmit={(e) => e.preventDefault()}
      handleSearchOnChange={(e) => e.target.value}
      handleSearchSelect={handleOnSelect} // progr/project/sshg dropdown
      topFivePrograms={topFivePrograms}
      topFiveProjects={topFiveProjects}
      topFiveStakeholders={topFiveStakeholders}
      isComparisonStakeholder={isComparisonStakeholder}
      levels={levels}
      cardCategory={cardCategory}
      selectOptions={levelOptions}
      selectedOptions={selectedOptions}
      handleSelectOnSelect={handleSelectOnSelect} // level dropdown
      isDisabled={isDisabled}
    />
  );
};
