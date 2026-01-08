'use client';

// @mui
import { Box, Stack, SxProps, useMediaQuery, useTheme } from '@mui/material';

// react
import { useEffect, useState, Dispatch, SetStateAction } from 'react';

// validators
import { ProgramOverviewArray } from 'src/validator/program';
import { ProjectOverviewArray } from 'src/validator/project';
import { IOption } from 'src/@types/option';

// hooks
import useProjects from 'src/hooks/backend/useProjects';
import usePrograms from 'src/hooks/backend/usePrograms';
import useProgramsProjects from 'src/hooks/backend/useProgramsProjects';

// redux
import { useSelector, useDispatch } from 'react-redux';

// hooks
import useBulkUpload from 'src/hooks/backend/useBulkUploadV2';
import { TRootState } from 'src/redux/rootReducer';
import {
  setOnConfirmCallback,
  setShowErrorWarningModal,
  setIsDownloadError,
  setIsExportError,
} from 'src/redux/slices/bulkUpload';

// next
import { useParams } from 'next/navigation';

// context
import { TopicsEnum, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

// static data
import {
  manageDataSelector,
  bulkUploadNotificationBannerMessage,
} from 'src/_cmp_static/_cmp_bulk_upload';

// utils
import { sortAndFilterStringData } from 'src/utils/sortAndFilterStringData';
import { Status } from 'src/constants/projects';
// Component
import { SelectComponent } from '@/stories/components/Select/Select';
import { InfoOutlined } from '@mui/icons-material';
import useAuth from 'src/hooks/useAuth';

export interface IBulkUploadSelector {
  programs?: ProgramOverviewArray;
  projects?: ProjectOverviewArray;
  activePage: TopicsEnum | null;
  activeTopic?: { value: string; label: string };
  isProcessing?: boolean;
  isAccordionExpanded?: boolean;
  setIsAccordionExpanded?: Dispatch<SetStateAction<boolean>>;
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
  children?: React.ReactNode;
  selectSxProps?: SxProps;
  reduceWidth?: number;
  bulkUploadSelectorSearch?: boolean;
  labelSxProps?: SxProps;
  showSearchBar?: boolean;
  optionsSxProps?: SxProps;
  placeholder?: string;
  removeOptional?: boolean;
};

export const CommonSelectComponent = ({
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
  children,
  selectSxProps,
  reduceWidth,
  bulkUploadSelectorSearch = true,
  labelSxProps,
  showSearchBar,
  optionsSxProps = {},
  placeholder,
  removeOptional,
}: CommonSelectProps) => {
  const theme = useTheme();

  const selectButtonSize = { width: 334, height: 55 };

  // selected value
  const formSxProps = {
    backgroundColor: theme.newPalette.neutrals[20],
    m: 0,
    '& > .MuiOutlinedInput-root': {
      ...theme.newTypography.title.h4,
      [theme.breakpoints.down('lg')]: {
        fontSize: theme.spacing(1.875),
      },
      '& > .MuiOutlinedInput-input': {
        paddingLeft: 0,
      },
    },
  };

  const menuListProps = {
    backgroundColor: theme.newPalette.common.white,
    padding: theme.spacing(0, 1, 1, 1),
    maxHeight: customHeight,
  };

  const scrollSxProps = {
    backgroundColor: theme.newPalette.common.white,
  };

  const searchSxProps = {
    backgroundColor: theme.newPalette.common.white,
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
    paddingBottom: theme.spacing(0.5),
  };

  const menuListSxProps = {
    backgroundColor: theme.newPalette.common.white,
    '&:hover': {
      backgroundColor: theme.newPalette.blue[95],
      borderRadius: theme.spacing(0.5),
    },
    padding: theme.spacing(1, 1.5),
    marginBottom: theme.spacing(0.5),
    height: 40,
    width: 375,
    maxWidth: '100%',
    ...optionsSxProps,
  };

  // placeholder
  const inputLabelSxProps = {
    padding: `${theme.spacing(0.5)} 0`,
    ...theme.newTypography.title.h4,
    [theme.breakpoints.down('lg')]: {
      fontSize: theme.spacing(1.875),
    },
    left: theme.spacing(-1.75),
    ...labelSxProps,
  };

  // title select
  const titleSxProps = {
    height: theme.spacing(2),
    marginLeft: 0,
    ...theme.newTypography.label.medium.s,
    [theme.breakpoints.down('lg')]: {
      fontSize: theme.spacing(1.125),
      height: theme.spacing(1.5),
      marginBottom: theme.spacing(0.375),
    },
    color: theme.newPalette.common.white,
  };
  const isXlUp = useMediaQuery(theme.breakpoints.up('xl')); // >= 1920px
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg')); // >= 1440px
  const isMdUp = useMediaQuery(theme.breakpoints.up('md')); // >= 1024px

  return (
    <SelectComponent
      searchBoxWidth={'auto'}
      key={id}
      titleText={titleText}
      inputLabel={inputLabel}
      value={[value]}
      onSelect={onSelect}
      options={options}
      width={customWidth || selectButtonSize.width}
      height={selectButtonSize.height}
      multiple={false}
      isDisabled={isDisabled}
      isEditMode
      enableTooltip
      showSearchBar={showSearchBar}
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
      mode="dark"
      showSelectBorder={false}
      bulkUploadSelectorSearch={bulkUploadSelectorSearch}
      selectSxProps={selectSxProps}
      bulkUploadReduceWidth={reduceWidth}
      placeholder={placeholder}
      removeOptional={removeOptional}
    >
      {children}
    </SelectComponent>
  );
};

const NotificationBanner = ({ message, error }) => {
  const theme = useTheme();
  return (
    <Box
      sx={{
        backgroundColor: error ? '#F8CCC9' : theme.newPalette.blue[90],
        padding: theme.spacing(1, 2),
        borderRadius: theme.spacing(0.5),
        color: error ? '#6F2520' : theme.newPalette.blue[30],
      }}
    >
      <Stack direction={'row'} gap={1} sx={{ alignItems: 'center', whiteSpace: 'normal' }}>
        <InfoOutlined
          sx={{
            color: error ? '#6F2520' : theme.newPalette.blue[30],
          }}
        />
        <Box
          sx={{
            [theme.breakpoints.up('xl')]: {
              ...theme.newTypography.label.medium.m,
              lineHeight: '140%',
            },
            [theme.breakpoints.down('xl')]: {
              ...theme.newTypography.label.medium.s,
            },
          }}
        >
          {message}
        </Box>
      </Stack>
    </Box>
  );
};

const renderNotificationBanner = ({
  isProcessing,
  isBulkUploadProcessStarted,
  isStakeholderTopicDisabled,
  isProjectOptionsEmpty,
}) => {
  if (isProcessing) {
    return (
      <NotificationBanner
        message={bulkUploadNotificationBannerMessage.processingMessage}
        error={false}
      />
    );
  }

  if (isBulkUploadProcessStarted) {
    return (
      <NotificationBanner
        message={bulkUploadNotificationBannerMessage.isBulkUploadProcess}
        error={false}
      />
    );
  }

  if (isStakeholderTopicDisabled) {
    return (
      <NotificationBanner
        message={bulkUploadNotificationBannerMessage.noStakeholdersMessage}
        error={false}
      />
    );
  }

  if (isProjectOptionsEmpty) {
    return (
      <NotificationBanner message={bulkUploadNotificationBannerMessage.noProjectsMessage} error />
    );
  }
  return null;
};

export const BulkUploadSelector = ({
  activeTopic,
  activePage,
  isProcessing,
  isAccordionExpanded,
  setIsAccordionExpanded,
  ...restProps
}: IBulkUploadSelector) => {
  const theme = useTheme();
  const dispatch = useDispatch();

  const isXlUp = useMediaQuery(theme.breakpoints.up('xl')); // >= 1920px
  const isLgUp = useMediaQuery(theme.breakpoints.up('lg')); // >= 1440px
  const isMdUp = useMediaQuery(theme.breakpoints.up('md')); // >= 1024px

  const { hasUploadError, isErrorFileDownloaded, isErrorFileName } = useSelector(
    (propState: TRootState) => propState.bulkUpload
  );

  const {
    selectedProgram,
    selectedProject,
    selectedTopic,
    isBulkUploadProcessStarted,
    updateSelectedProgram,
    updateSelectedProject,
    updateSelectedTopic,
    updateBulkUploadProcessStarted,
  } = useBulkUploadModal();
  const params = useParams();

  const { projectFileStatus } = useBulkUpload(
    selectedProgram,
    selectedProject && selectedProject,
    selectedTopic && selectedTopic
  );
  const projectId = typeof params?.projectId !== undefined ? (params?.projectId as string) : '';
  const activeProgram = typeof params?.programId !== undefined ? (params?.programId as string) : '';
  const { isLoadingPrograms, programs } = usePrograms();
  const { isLoadingProjects, projects } = useProjects(selectedProgram ?? '');
  const { programsProjects } = useSelector((state: TRootState) => state.programs);
  const [fileProcessing, setFileProcessing] = useState<boolean>(false);
  const { mutateProgramsProjects } = useProgramsProjects();

  const { clientInfo } = useAuth();

  const topics = [
    {
      value: TopicsEnum.STAKEHOLDER,
      label: 'Stakeholders',
      disabled: false,
    },
    {
      value: TopicsEnum.CHANGEIMPACT,
      label: 'Change impacts',
      disabled:
        programsProjects?.some((program) =>
          program?.projects?.some(
            (project) => project?.id === selectedProject && (project?.sgCount ?? 0) < 1
          )
        ) ?? true,
    },
    {
      value: TopicsEnum.COMMUNICATION,
      label: 'Communications',
      disabled:
        programsProjects?.some((program) =>
          program?.projects?.some(
            (project) => project?.id === selectedProject && (project?.sgCount ?? 0) < 1
          )
        ) ?? true,
    },
  ];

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

  useEffect(() => {
    if (sortedPrograms?.length === 1) updateSelectedProgram(sortedPrograms[0].value);
  }, [sortedPrograms]);

  useEffect(() => {
    if (sortedProjects?.length === 1) updateSelectedProject(sortedProjects[0].value);
  }, [projectOptions]);

  const topicOptions = selectedProject
    ? (topics.map((topic) => ({
        name: topic.label,
        value: topic.value,
        disabled: topic.disabled,
      })) as IOption[])
    : [];

  useEffect(() => {
    if (selectedProject) {
      const getLatestProgramProject = async () => {
        await mutateProgramsProjects();
      };
      getLatestProgramProject();
      const fetchProjectFileStatus = async () => {
        try {
          const response = await projectFileStatus();
          if (
            (clientInfo?.userInfoUId !== response?.data?.stakeholder?.createdBy &&
              response?.data?.stakeholder?.status === 'InProgress') ||
            (clientInfo?.userInfoUId !== response?.data?.changeimpact?.createdBy &&
              response?.data?.changeimpact?.status === 'InProgress') ||
            (clientInfo?.userInfoUId !== response?.data?.communications?.createdBy &&
              response?.data?.communications?.status === 'InProgress')
          ) {
            setFileProcessing(true);
            updateSelectedTopic('');
          } else if (
            (clientInfo?.userInfoUId === response?.data?.stakeholder?.createdBy &&
              response?.data?.stakeholder?.status === 'InProgress') ||
            (clientInfo?.userInfoUId === response?.data?.changeimpact?.createdBy &&
              response?.data?.changeimpact?.status === 'InProgress') ||
            (clientInfo?.userInfoUId === response?.data?.communications?.createdBy &&
              response?.data?.communications?.status === 'InProgress')
          ) {
            updateSelectedTopic(
              response?.data?.stakeholder?.status === 'InProgress'
                ? TopicsEnum.STAKEHOLDER
                : response?.data?.changeimpact?.status === 'InProgress'
                  ? TopicsEnum.CHANGEIMPACT
                  : TopicsEnum.COMMUNICATION
            );
            setFileProcessing(false);
          } else {
            setFileProcessing(false);
          }
        } catch (error) {
          setFileProcessing(false);
        }
      };

      fetchProjectFileStatus();
      if (
        programsProjects?.some((program) =>
          program?.projects?.some(
            (project) => project?.id === selectedProject && project?.sgCount < 1
          )
        )
      ) {
        updateSelectedTopic(TopicsEnum.STAKEHOLDER);
      }
      updateBulkUploadProcessStarted(false);
    }
  }, [selectedProject]);

  useEffect(() => {
    if (activeProgram || projectId || activeTopic || activePage) {
      updateSelectedProgram(activeProgram);
      updateSelectedTopic((activeTopic?.value as string) ?? activePage);
      updateSelectedProject(projectId);
    }
    return () => {
      updateSelectedProgram('');
      updateSelectedTopic('');
      updateBulkUploadProcessStarted(false);
      updateSelectedProject('');
    };
  }, []);

  const handleProgramChange = (selectedValue) => {
    const selected = sortedPrograms.find((program) => program.value === selectedValue[0]);
    if (isErrorFileName && !isErrorFileDownloaded && hasUploadError) {
      dispatch(setShowErrorWarningModal(true));
      dispatch(
        setOnConfirmCallback(() => {
          updateSelectedProgram(selected ? selected.value : '');
          updateSelectedProject('');
          updateSelectedTopic('');
          setIsDownloadError(false);
          setIsExportError(false);
          setFileProcessing(false);
          updateBulkUploadProcessStarted(false);
        })
      );
    } else {
      updateSelectedProgram(selected ? selected.value : '');
      updateSelectedProject('');
      updateSelectedTopic('');
      dispatch(setIsDownloadError(false));
      dispatch(setIsExportError(false));
      setFileProcessing(false);
      updateBulkUploadProcessStarted(false);
    }
  };

  const handleProjectChange = (selectedValue) => {
    const selected = sortedProjects.find((__project) => __project.value === selectedValue[0]);
    if (isErrorFileName && !isErrorFileDownloaded && hasUploadError) {
      dispatch(setShowErrorWarningModal(true));
      dispatch(
        setOnConfirmCallback(() => {
          updateSelectedProject(selected ? selected.value : '');
          updateSelectedTopic('');
          setIsDownloadError(false);
          setIsExportError(false);
        })
      );
    } else {
      updateSelectedProject(selected ? selected.value : '');
      updateSelectedTopic('');
      dispatch(setIsDownloadError(false));
      dispatch(setIsExportError(false));
    }
  };

  const handleTopicChange = (selectedValue) => {
    if (setIsAccordionExpanded) {
      setIsAccordionExpanded(false);
    }
    if (isErrorFileName && !isErrorFileDownloaded && hasUploadError) {
      dispatch(setShowErrorWarningModal(true));
      dispatch(
        setOnConfirmCallback(() => {
          updateSelectedTopic(selectedValue[0]);
          setIsDownloadError(false);
          setIsExportError(false);
        })
      );
    } else {
      updateSelectedTopic(selectedValue[0]);
      dispatch(setIsDownloadError(false));
      dispatch(setIsExportError(false));
    }
  };

  return (
    <Box width={isXlUp ? 1214 : isLgUp ? 974 : isMdUp ? 728 : 728}>
      {fileProcessing ||
      isBulkUploadProcessStarted ||
      (selectedProgram && !isLoadingProjects && sortedProjects?.length < 1) ? (
        <Box
          width={isXlUp ? 1214 : isLgUp ? 974 : isMdUp ? 728 : 728}
          marginBottom={theme.spacing(2)}
        >
          {renderNotificationBanner({
            isProcessing: fileProcessing,
            isBulkUploadProcessStarted,
            isStakeholderTopicDisabled: false,
            isProjectOptionsEmpty:
              sortedPrograms?.filter((pro) => pro?.value === selectedProgram)?.length > 0 &&
              !isLoadingProjects &&
              sortedProjects?.length < 1,
          })}
        </Box>
      ) : null}

      <Stack
        sx={{
          backgroundColor: theme.newPalette.neutrals[20],
          padding:
            isXlUp || isLgUp ? theme.spacing(2, 3, 3, 3) : theme.spacing(1.5, 2.25, 2.25, 2.25),
          borderRadius: theme.spacing(2),
          width: '100%',
        }}
      >
        {!activeTopic && (
          <Stack
            direction="row"
            columnGap={isXlUp || isLgUp ? 2.5 : 1.875}
            justifyContent={'space-between'}
            id="bulkselector1"
            sx={{
              '& > div': {
                borderRight: `2px solid ${theme.newPalette.texts[44]}`,
                '& svg': {
                  right: theme.spacing(1.5),
                  height: 32,
                  width: 32,
                  top: 'auto',
                },
                [theme.breakpoints.down('lg')]: {
                  '& svg': {
                    right: theme.spacing(1.125),
                    height: 24,
                    width: 24,
                  },
                },
              },
              '& > div:last-child': {
                borderRight: 'none',
                '& svg': {
                  right: theme.spacing(-0.5),
                  [theme.breakpoints.down('lg')]: {
                    right: theme.spacing(-0.375),
                  },
                },
              },
            }}
          >
            <CommonSelectComponent
              id={`program-${sortedPrograms.length}`}
              titleText={manageDataSelector.programName}
              inputLabel="Select a program"
              value={
                sortedPrograms?.filter((pro) => pro?.value === selectedProgram)?.length > 0
                  ? selectedProgram
                  : ''
              }
              isDisabled={
                sortedPrograms?.length < 2 ? true : !restProps.programs ? isLoadingPrograms : false
              }
              options={sortedPrograms}
              onSelect={handleProgramChange}
              customWidth={isXlUp ? 433 : isLgUp ? 313 : isMdUp ? 233.5 : 233.5}
              customHeight={isXlUp ? 390 : isLgUp ? 390 : isMdUp ? 260 : 390}
              panelMaxWidth={isXlUp ? 433 : isLgUp ? 313 : isMdUp ? 233.5 : 233.5}
              selectSxProps={{
                '& .MuiSelect-icon': {
                  visibility: sortedPrograms?.length < 2 ? 'hidden' : 'visible',
                },
              }}
              reduceWidth={isXlUp ? 125 : isLgUp ? 80 : isMdUp ? 80 : 80}
              showSearchBar
            />
            <CommonSelectComponent
              id={`project-${sortedProjects.length}`}
              titleText={manageDataSelector.projectName}
              inputLabel="Select a project"
              value={
                sortedProjects?.filter((pro) => pro?.value === selectedProject)?.length > 0
                  ? selectedProject
                  : ''
              }
              isDisabled={
                sortedPrograms?.filter((pro) => pro?.value === selectedProgram)?.length < 1 ||
                sortedProjects?.length < 2 ||
                isLoadingProjects
              }
              options={sortedProjects}
              onSelect={handleProjectChange}
              customWidth={isXlUp ? 433 : isLgUp ? 313 : isMdUp ? 233.5 : 233.5}
              customHeight={isXlUp ? 390 : isLgUp ? 390 : isMdUp ? 260 : 390}
              panelMaxWidth={isXlUp ? 433 : isLgUp ? 313 : isMdUp ? 233.5 : 233.5}
              selectSxProps={{
                '& .MuiSelect-icon': {
                  visibility: sortedProjects?.length < 2 ? 'hidden' : 'visible',
                },
              }}
              reduceWidth={isXlUp ? 125 : isLgUp ? 90 : isMdUp ? 60 : 60}
              showSearchBar
            />
            <CommonSelectComponent
              id={`topic-${topicOptions.length}`}
              titleText={manageDataSelector.topicName}
              inputLabel="Select a topic"
              value={selectedProject && selectedTopic ? selectedTopic : ''}
              isDisabled={
                sortedProjects?.filter((pro) => pro?.value === selectedProject)?.length < 1 ||
                fileProcessing ||
                isBulkUploadProcessStarted
              }
              options={topicOptions}
              omitSort
              onSelect={handleTopicChange}
              customWidth={isXlUp ? 260 : isLgUp ? 260 : isMdUp ? 195 : 195}
              panelMaxWidth={isXlUp ? 260 : isLgUp ? 260 : isMdUp ? 195 : 195}
              showSearchBar={false}
            >
              {renderNotificationBanner({
                isProcessing: false,
                isBulkUploadProcessStarted: false,
                isStakeholderTopicDisabled: topicOptions.find(
                  (topic) =>
                    topic.value === TopicsEnum.STAKEHOLDER &&
                    programsProjects?.some((program) =>
                      program?.projects?.some(
                        (project) => project?.id === selectedProject && project?.sgCount < 1
                      )
                    )
                ),
                isProjectOptionsEmpty: false, // this means no stakeholders
              })}
            </CommonSelectComponent>
          </Stack>
        )}
      </Stack>
    </Box>
  );
};
