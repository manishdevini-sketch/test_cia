'use client';

// react
import React, { useState } from 'react';

// mui
import { Box, styled, Grid, useTheme, SxProps, Stack, Typography } from '@mui/material';

// components
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { BulkUploadModal } from 'src/stories/components/BulkUpload';
import { OutlinedButton } from 'src/stories/components/Button';
import { ContactSupport } from 'src/stories/components/ContactSupport/ContactSupport';
import { Iconify } from 'src/stories/components/Iconify';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// redux
import { dispatch } from 'src/redux/store';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { impactDetailInitialState, setImpactDetails } from 'src/redux/slices/changeImpactDetail';
import { setIsBulkUploadOpenProject } from 'src/redux/slices/common';

// context
import { TopicsEnum } from 'src/contexts/BulkUploadModalContext';

// mock
import { noDataMessage } from 'src/_cmp_static';

// auth
import {
  ProjectEditorAccess,
  ProgramEditorAccess,
  OrganizationEditorAccess,
  EnterpriseEditorAccess,
} from 'src/auth/role-access-groups';

// hooks
import useRoles from 'src/hooks/useRoles';

// lodash
import { startCase } from 'lodash';

// constants
import { Status } from 'src/constants/projects';

// icon
import FolderSearchIcon from 'src/icons/folderSearch';

// enums
export enum ButtonTitleEnum {
  STAKEHOLDER_GROUPS = 'stakeholder groups',
  CHANGE_IMPACT_DATA = 'change impact data',
  COMMUNICATIONS = 'communications data',
  PROGRAMS = 'new programs',
  PROGRAM = 'new program',
  PROJECTS = 'new projects',
}

export const NoDataBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: theme.spacing(8, 7),
  gap: theme.spacing(4),
  minHeight: 79,
  background: theme.newPalette.surface[97],
  borderRadius: theme.spacing(3),
  width: '100%',
}));

export const StyledFilledButton = styled(OutlinedButton)(({ theme }) => ({
  bottom: 0,
  right: 0,
  marginLeft: 0,
  backgroundColor: theme.newPalette.neutrals[20],
  color: theme.newPalette.common.white,
  border: `1px solid ${theme.newPalette.neutrals[20]}`,
  marginRight: theme.spacing(2),
}));

export const StyledOutlinedButton = styled(OutlinedButton)(({ theme }) => ({
  bottom: 0,
  right: 0,
  marginLeft: 0,
  backgroundColor: theme.newPalette.surface[97],
  color: theme.newPalette.texts[20],
  border: `1px solid ${theme.newPalette.neutrals[60]}`,
  marginRight: theme.spacing(2),
}));

export const StyledButtonLink = styled(OutlinedButton)(({ theme }) => ({
  bottom: 0,
  right: 0,
  marginLeft: 0,
  backgroundColor: 'transparent',
  color: theme.newPalette.texts[20],
  fontSize: '16px',
  border: 'transparent',
  padding: 0,
  textDecoration: 'underline',
  '&:hover': {
    backgroundColor: 'transparent',
    color: 'black',
    textDecoration: 'underline',
  },
}));

export interface INoDataMessage {
  programId?: string;
  content: string;
  activeLabel?: string;
  isStakeholderDataEmpty?: boolean;
  isViewerOnly?: boolean;
  isLoadingError?: boolean;
  isFilterDataEmpty?: boolean;
  isTableLoading?: boolean;
  isErrorLoadingMode?: boolean;
  isCreateMode?: boolean;
  isDataEmpty?: boolean;
  isTabSwitch?: boolean;
  sx?: SxProps;
}

export function NoDataMessage({
  programId: programID,
  content,
  activeLabel,
  isStakeholderDataEmpty,
  isLoadingError,
  isTableLoading,
  isErrorLoadingMode,
  isFilterDataEmpty,
  isCreateMode,
  isViewerOnly,
  isDataEmpty,
  isTabSwitch = false,
  sx,
}: INoDataMessage) {
  const theme = useTheme();
  const programId = programID ?? '';
  const { isBulkUploadOpenProject } = useSelector((state: TRootState) => state.common);
  const { handleEmailClick } = useContactSupport();
  const handleBulkUploadOpen = (isOpen: boolean) => dispatch(setIsBulkUploadOpenProject(isOpen));

  const { roleProvidesAccess } = useRoles();

  const isEditor = useState<boolean>(() => {
    const editorRoles = [
      ProjectEditorAccess,
      ProgramEditorAccess,
      OrganizationEditorAccess,
      EnterpriseEditorAccess,
    ];
    return editorRoles.some((role) => roleProvidesAccess(role));
  });

  const emptyDataDescription = () => {
    let trimmedContent = content.trim().toLowerCase();
    if (
      trimmedContent === 'change impact summary' ||
      trimmedContent === 'change impact perception graph'
    ) {
      trimmedContent = 'change impact analysis';
    } else if (trimmedContent === 'stakeholder prioritization graph') {
      trimmedContent = 'stakeholder analysis';
    } else if (trimmedContent === 'planned communications graph') {
      trimmedContent = 'communications';
    }

    switch (trimmedContent) {
      case 'stakeholder analysis':
        return noDataMessage(programId, content, ButtonTitleEnum.STAKEHOLDER_GROUPS)
          .stakeholderEmptyDataDescription;
      case 'change impact analysis':
        return noDataMessage(programId, content, ButtonTitleEnum.CHANGE_IMPACT_DATA)
          .changeImpactsEmptyDataDescription;
      case 'communications':
        return noDataMessage(programId, content, ButtonTitleEnum.COMMUNICATIONS)
          .communicationsEmptyDataDescription;
      default:
        return noDataMessage(programId, content, ButtonTitleEnum.PROJECTS).emptyDataDescription;
    }
  };

  // TODO: This could probably be deleted
  const readAndValidateMock = async () =>
    Promise.resolve({
      validationError: [],
      jsonArray: [],
    });

  // TODO: This could probably be deleted
  const uploadCallbackMock = (data: unknown[]) => {
    console.log('Uploading data:', data);
  };

  const isProgramsTabSwitch = content.toLowerCase() === 'programs' && isTabSwitch;

  const prefilledTopic = isStakeholderDataEmpty
    ? { value: TopicsEnum.STAKEHOLDER, label: 'Stakeholder analysis' }
    : content.toLowerCase() === 'change impact analysis'
      ? { value: TopicsEnum.CHANGEIMPACT, label: 'Change impact analysis' }
      : content.toLowerCase() === 'communications'
        ? { value: TopicsEnum.COMMUNICATION, label: 'Communication analysis' }
        : isProgramsTabSwitch
          ? { value: 'PROGRAM', label: 'Program' }
          : content.toLowerCase() === 'programs'
            ? { value: 'PROGRAMS', label: 'Programs' }
            : content.toLowerCase() === 'projects'
              ? { value: 'PROJECTS', label: 'Projects' }
              : undefined;

  const buttonTitle =
    prefilledTopic?.label === 'Stakeholder analysis'
      ? ButtonTitleEnum.STAKEHOLDER_GROUPS
      : prefilledTopic?.label === 'Change impact analysis'
        ? ButtonTitleEnum.CHANGE_IMPACT_DATA
        : prefilledTopic?.label === 'Communication analysis'
          ? ButtonTitleEnum.COMMUNICATIONS
          : prefilledTopic?.label === 'Program' && isTabSwitch
            ? ButtonTitleEnum.PROGRAM
            : prefilledTopic?.label === 'Programs'
              ? ButtonTitleEnum.PROGRAMS
              : prefilledTopic?.label === 'Projects'
                ? ButtonTitleEnum.PROJECTS
                : '';

  const createButton = noDataMessage(programId, content, buttonTitle).createButton;

  const uploadButton = noDataMessage(programId, content, buttonTitle).uploadButton;

  const supportButton = noDataMessage(programId, content, buttonTitle).supportButton;

  const createLink = () => {
    if (buttonTitle === ButtonTitleEnum.CHANGE_IMPACT_DATA) {
      dispatch(setImpactDetails(impactDetailInitialState));
      return createButton.addImpactLink;
    }

    if (buttonTitle === ButtonTitleEnum.PROGRAM && isTabSwitch) {
      return createButton.addProgram;
    }

    return createButton.addCommLink;
  };

  return (
    <NoDataBox
      sx={{
        paddingX: theme.spacing(41.875),
        paddingTop: theme.spacing(25.375),
        paddingBottom: theme.spacing(32.75),
        ...sx,
      }}
    >
      <Box
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          width: '640px',
          alignSelf: 'center',
        }}
        gap={!isFilterDataEmpty ? 5 : 0}
      >
        {(isTableLoading || isDataEmpty) && (
          <Iconify
            icon={noDataMessage(programId, content, buttonTitle).tableLoadingIcon}
            sx={{ height: theme.spacing(5), width: theme.spacing(5) }}
          />
        )}
        {isLoadingError && (
          <Iconify
            icon={noDataMessage(programId, content, buttonTitle).tableErrorIcon}
            sx={{ height: theme.spacing(5), width: theme.spacing(5) }}
          />
        )}
        {isFilterDataEmpty && (
          <Stack sx={{ alignSelf: 'center' }}>
            <FolderSearchIcon />
          </Stack>
        )}
        {isFilterDataEmpty ? (
          <Stack>
            <Typography sx={{ marginTop: theme.spacing(3), alignSelf: 'center' }}>
              {noDataMessage(programId, content, buttonTitle).isFilterDataEmptyTitle}
            </Typography>
            <Typography sx={{ alignSelf: 'center' }}>
              {noDataMessage(programId, content, buttonTitle).isFilterDataEmptySubtitle}
            </Typography>
          </Stack>
        ) : (
          <SectionTitle
            title={
              isTableLoading
                ? noDataMessage(programId, content, buttonTitle).loadingTitle
                : isEditor[0] && isDataEmpty && !isViewerOnly
                  ? noDataMessage(programId, content, buttonTitle).emptyDataTitle
                  : isErrorLoadingMode || isLoadingError
                    ? noDataMessage(programId, content, buttonTitle).errorLoadingTitle
                    : isCreateMode
                      ? noDataMessage(programId, content, buttonTitle, activeLabel)[
                          isProgramsTabSwitch ? 'noTitle' : 'noCompletedTitle'
                        ]
                      : noDataMessage(programId, content, buttonTitle, activeLabel)[
                          isProgramsTabSwitch ? 'noTitle' : 'title'
                        ]
            }
            subtitle={
              isLoadingError || isErrorLoadingMode
                ? noDataMessage(programId, content, buttonTitle).tableErrorDescription
                : isTableLoading
                  ? noDataMessage(programId, content, buttonTitle).emptyDataDescription
                  : isCreateMode && !isLoadingError && !isErrorLoadingMode
                    ? noDataMessage(programId, content, buttonTitle)[
                        isProgramsTabSwitch
                          ? `no${activeLabel === 'in-progress' ? Status.InProgress : startCase(activeLabel)}Status`
                          : 'noCompletedDescription'
                      ]
                    : isEditor[0] && isDataEmpty && !isViewerOnly
                      ? content === 'stakeholder prioritization graph'
                        ? noDataMessage(programId, content, buttonTitle)
                            .stakeholderEmptyDataDescription
                        : noDataMessage(programId, content, buttonTitle).emptyDataDescription
                      : !isViewerOnly
                        ? noDataMessage(programId, content, buttonTitle)[
                            isProgramsTabSwitch
                              ? `no${activeLabel === 'in-progress' ? Status.InProgress : startCase(activeLabel)}Status`
                              : 'description'
                          ]
                        : noDataMessage(programId, content, buttonTitle).descriptionRestricted
            }
            sx={{
              maxWidth: '640px',
              '& .css-zmr5s7': {
                fontSize: theme.newTypography.title.h2,
                color: theme.newPalette.texts[20],
                ...((isLoadingError || isDataEmpty) && {
                  fontSize: theme.newTypography.title.h5,
                  color: theme.newPalette.texts[20],
                }),
                ...((isTableLoading || isLoadingError) && {
                  fontSize: '24px',
                  color: 'black',
                  fontWeight: 600,
                }),
              },
              '& .css-hfx3m1-MuiTypography-root': {
                fontSize: theme.newTypography.title.h4,
                color: theme.newPalette.texts[35],
                ...((isLoadingError || isDataEmpty) && {
                  fontSize: theme.newTypography.body.regular.m,
                  color: theme.newPalette.texts[20],
                }),
                ...((isTableLoading || isLoadingError) && {
                  fontSize: '16px',
                  color: 'black',
                }),
              },
              alignSelf: 'center',
            }}
            stackSx={{
              maxWidth: '640px',
              minWidth: { lg: '100%', md: '640px' },
              width: isTableLoading ? theme.spacing(80) : 'max-content',
              rowGap: isTableLoading ? theme.spacing(2) : theme.spacing(1),
            }}
          />
        )}
        {!isLoadingError &&
          !isErrorLoadingMode &&
          isEditor[0] &&
          !isViewerOnly &&
          !isDataEmpty &&
          !isFilterDataEmpty &&
          !isCreateMode &&
          !isTabSwitch &&
          !isTableLoading && (
            <Grid container direction="row" alignItems="center">
              <Grid item key={uploadButton.buttonTitle}>
                <Box>
                  <StyledFilledButton
                    onClick={() => handleBulkUploadOpen(true)}
                    size={'small'}
                    icon={uploadButton.buttonIcon}
                  >
                    {uploadButton.buttonTitle}
                  </StyledFilledButton>
                </Box>
              </Grid>
              {buttonTitle !== ButtonTitleEnum.STAKEHOLDER_GROUPS && (
                <Grid item key={createButton.buttonTitle}>
                  <Box>
                    <StyledOutlinedButton
                      link={createLink()}
                      size={'small'}
                      icon={createButton.buttonIcon}
                    >
                      {createButton.buttonTitle}
                    </StyledOutlinedButton>
                  </Box>
                </Grid>
              )}
              <BulkUploadModal
                open={isBulkUploadOpenProject}
                onClose={() => handleBulkUploadOpen(false)}
                loading={false}
                readAndValidate={readAndValidateMock}
                uploadCallback={uploadCallbackMock}
                activeTopic={prefilledTopic}
              />
            </Grid>
          )}
        {isCreateMode && !isErrorLoadingMode && !isTableLoading && (
          <Grid item key={createButton.buttonTitle}>
            <Box>
              {/* <StyledFilledButton link={createLink()} size={'small'} icon={createButton.buttonIcon}>
                {createButton.buttonTitle}
              </StyledFilledButton> */}

              <ContactSupport
                clientName={'Test'}
                buttonSx={{
                  width: '100%',
                  textAlign: 'left',
                  display: 'block',
                }}
              />
            </Box>
          </Grid>
        )}
        {isErrorLoadingMode && !isTableLoading && (
          <Grid item key={supportButton.buttonTitle}>
            <Box>
              <StyledOutlinedButton onClick={handleEmailClick} size={'small'}>
                {supportButton.buttonTitle}
              </StyledOutlinedButton>
            </Box>
          </Grid>
        )}
        {(isTableLoading || isLoadingError) && (
          <Grid item key={createButton.buttonTitle}>
            <Box>
              <StyledButtonLink onClick={handleEmailClick} size={'small'}>
                {supportButton.buttonTitle}
              </StyledButtonLink>
            </Box>
          </Grid>
        )}
      </Box>
    </NoDataBox>
  );
}

export default NoDataMessage;
