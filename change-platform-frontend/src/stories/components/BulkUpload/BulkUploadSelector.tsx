'use client';

// @mui
import { FormControl, Stack, useTheme } from '@mui/material';

// react
import { useEffect, useState } from 'react';

// validators
import { ProgramOverviewArray } from 'src/validator/program';
import { ProjectOverviewArray } from 'src/validator/project';
import { IOption } from 'src/@types/option';

// types
import { IStakeholderOptionData } from '@/[programId]/cmp-my-projects/[projectId]/change-impacts-analysis/change-impact-detail/AttributeTable';

// hooks
import useProjects from 'src/hooks/backend/useProjects';
import usePrograms from 'src/hooks/backend/usePrograms';
import useMasterData from 'src/hooks/backend/useMasterData';

// next
import { useParams } from 'next/navigation';

// context
import { TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// static data
import { manageDataSelector, selectorTitle } from 'src/_cmp_static/_cmp_bulk_upload';

// utils
import { sortAndFilterStringData } from 'src/utils/sortAndFilterStringData';
import { Status } from 'src/constants/projects';
import { destructureOrgLevelsByLevel } from 'src/utils/destructureOrgLevels';

// Component
import { SelectComponent } from '@/stories/components/Select/Select';

export interface IBulkUploadSelector {
  programs?: ProgramOverviewArray;
  projects?: ProjectOverviewArray;
  activePage: TopicsEnum;
  activeTopic?: { value: string; label: string };
}

type CommonSelectProps = {
  id: string;
  isDisabled: boolean;
  titleText: string;
  value: string;
  onSelect: (value: string[]) => void;
  options: IOption[];
  inputLabel: string;
  customWidth?: number;
  customHeight?: number;
  panelMaxWidth?: number;
  omitSort?: boolean;
};

const CommonSelectComponent = ({
  id,
  isDisabled,
  titleText,
  value,
  onSelect,
  options,
  inputLabel,
  customWidth,
  customHeight,
  panelMaxWidth,
  omitSort,
}: CommonSelectProps) => {
  const theme = useTheme();

  const selectButtonSize = { width: 334, height: 48 };

  const formSxProps = {
    backgroundColor: theme.newPalette.common.white,
    m: theme.spacing(0.5, 0, 0, 0),
  };

  const menuListProps = {
    backgroundColor: theme.newPalette.common.white,
    padding: `${theme.spacing(2)} ${theme.spacing(1)}`,
  };

  const scrollSxProps = {
    backgroundColor: theme.newPalette.common.white,
  };

  const searchSxProps = {
    backgroundColor: theme.newPalette.common.white,
    marginRight: theme.spacing(0.01),
    input: {
      '& .MuiInputBase-input': {
        color: theme.newPalette.texts[44],
      },
      '&::placeholder': {
        color: theme.newPalette.texts[44],
        fontSize: theme.spacing(1.75),
      },
    },

    '& .MuiSvgIcon-root svg': {
      color: theme.newPalette.texts[60],
    },
  };

  const menuListSxProps = {
    backgroundColor: theme.newPalette.common.white,
    '&:hover': {
      backgroundColor: theme.newPalette.blue[95],
      borderRadius: theme.spacing(0.5),
    },
    padding: `${theme.spacing(0.5)} ${theme.spacing(1.5)}`,
    margin: `${theme.spacing(1)} 0`,
  };

  const inputLabelSxProps = {
    padding: `${theme.spacing(0.5)} 0`,
    marginTop: theme.spacing(-1),
  };

  const titleSxProps = { height: theme.spacing(2), marginLeft: 0 };

  return (
    <SelectComponent
      key={id}
      titleText={titleText}
      inputLabel={inputLabel}
      value={[value]}
      onSelect={onSelect}
      options={options}
      width={selectButtonSize.width}
      height={selectButtonSize.height}
      multiple={false}
      isDisabled={isDisabled}
      isEditMode
      isRequired
      enableTooltip
      showSearchBar={!titleText.includes('Topic')}
      omitSort={omitSort}
      formControlSxProps={formSxProps}
      menuListProps={menuListProps}
      scrollSxProps={scrollSxProps}
      menuListSxProps={menuListSxProps}
      searchSxProps={searchSxProps}
      customWidth={customWidth}
      customHeight={customHeight}
      panelMaxWidth={panelMaxWidth}
      inputLabelSxProps={inputLabelSxProps}
      titleSxProps={titleSxProps}
    />
  );
};

export const BulkUploadSelector = ({
  activeTopic,
  activePage,
  ...restProps
}: IBulkUploadSelector) => {
  const theme = useTheme();

  const {
    selectedProgram,
    selectedProject,
    selectedTopic,
    updateSelectedProgram,
    updateSelectedProject,
    updateSelectedTopic,
  } = useBulkUploadModal();
  const params = useParams();

  const projectId = typeof params?.projectId !== undefined ? (params?.projectId as string) : '';
  const activeProgram = typeof params?.programId !== undefined ? (params?.programId as string) : '';
  const [isLoadingTopics, setIsLoadingTopics] = useState<boolean>(true);

  const [isTopicDisabled, setIsTopicDisabled] = useState(false);

  const { isLoadingPrograms, programs } = usePrograms();
  const { isLoadingProjects, projects } = useProjects(selectedProgram ?? '');

  const topics = [
    { value: TopicsEnum.STAKEHOLDER, label: 'Stakeholder analysis' },
    {
      value: TopicsEnum.CHANGEIMPACT,
      label: 'Change impacts',
    },
    {
      value: TopicsEnum.COMMUNICATION,
      label: 'Communications',
    },
  ];

  useEffect(() => {
    if (activeProgram || projectId || activeTopic || activePage) {
      updateSelectedProgram(activeProgram);
      updateSelectedProject(projectId);
      updateSelectedTopic((activeTopic?.value as string) ?? activePage);
    }
    return () => {
      updateSelectedProgram('');
      updateSelectedProject('');
      updateSelectedTopic('');
    };
  }, []);

  const { referenceData, isLoadingReferenceData } = useMasterData({
    projectId: selectedProject,
  });

  function isEmptyObject(obj) {
    return Object.keys(obj).length === 0 && obj.constructor === Object;
  }

  useEffect(() => {
    if (selectedProject) {
      setIsLoadingTopics(false);
    } else if (!isLoadingReferenceData && !isEmptyObject(referenceData)) {
      setIsLoadingTopics(true);
      const stakeholderData: IStakeholderOptionData[] = destructureOrgLevelsByLevel(
        referenceData?.orgLevels,
        4,
        true
      );
      setIsTopicDisabled(stakeholderData.length < 1);
      setIsLoadingTopics(false);
    }
  }, [selectedProject, referenceData, isLoadingReferenceData]);

  const projectOptions: ProjectOverviewArray = selectedProgram
    ? restProps.projects ?? projects
    : [];

  const sortedPrograms = sortAndFilterStringData(
    restProps.programs ? restProps.programs : programs,
    'status',
    Status.Draft
  ).map((program, index) => ({
    name: program.title,
    value: program.id,
    id: `${index}`,
  }));

  const sortedProjects = sortAndFilterStringData(projectOptions, 'status', Status.Draft).map(
    (_project, index) => ({ name: _project.title, value: _project.id, id: `${index}` })
  );

  const topicOptions = selectedProject
    ? (topics.map((topic) => ({
        name: topic.label,
        value: topic.value,
        disabled: isTopicDisabled && topic.value !== TopicsEnum.STAKEHOLDER,
      })) as IOption[])
    : [];

  const handleProgramChange = (selectedValue) => {
    const selected = sortedPrograms.find((program) => program.value === selectedValue[0]);
    updateSelectedProgram(selected ? selected.value : '');
    updateSelectedProject('');
    updateSelectedTopic('');
  };

  const handleProjectChange = (selectedValue) => {
    const selected = sortedProjects.find((__project) => __project.value === selectedValue[0]);
    updateSelectedProject(selected ? selected.value : '');
    updateSelectedTopic('');
  };

  const handleTopicChange = (selectedValue) => {
    updateSelectedTopic(selectedValue[0]);
  };

  return (
    <Stack
      sx={{
        backgroundColor: theme.newPalette.common.white,
        padding: theme.spacing(2, 3, 3, 3),
        borderRadius: theme.spacing(2),
      }}
    >
      {!activeTopic && (
        <Stack direction="row" rowGap={2} justifyContent={'space-between'} id="bulkselector1">
          <FormControl aria-label={manageDataSelector.programAltText} sx={{ margin: 0 }}>
            <CommonSelectComponent
              id={`program-${sortedPrograms.length}`}
              titleText={selectorTitle.programSelectorTitle}
              inputLabel="Select a program"
              value={selectedProgram || ''}
              isDisabled={isLoadingPrograms}
              options={sortedPrograms}
              onSelect={handleProgramChange}
              customWidth={334}
              customHeight={356}
              panelMaxWidth={334}
            />
          </FormControl>
          <FormControl aria-label={manageDataSelector.projectAltText}>
            <CommonSelectComponent
              id={`project-${sortedProjects.length}`}
              titleText={selectorTitle.projectSelectorTitle}
              inputLabel="Select a project"
              value={selectedProject || ''}
              isDisabled={isLoadingProjects || selectedProgram === ''}
              options={sortedProjects}
              onSelect={handleProjectChange}
              customWidth={334}
              customHeight={356}
              panelMaxWidth={334}
            />
          </FormControl>
          <FormControl aria-label={manageDataSelector.topicAltText}>
            <CommonSelectComponent
              id={`topic-${topicOptions.length}`}
              titleText={selectorTitle.topicSelectorTitle}
              inputLabel="Select a topic"
              value={selectedTopic || ''}
              isDisabled={isLoadingReferenceData || isLoadingTopics || selectedProject === ''}
              options={topicOptions}
              omitSort
              onSelect={handleTopicChange}
            />
          </FormControl>
        </Stack>
      )}
    </Stack>
  );
};
