'use client';

// react
import React, { useState } from 'react';

// mui
import { Box, styled, Grid, useTheme } from '@mui/material';

// components
import { SectionTitle } from 'src/stories/components/SectionTitle';
import { BulkUploadModal } from 'src/stories/components/BulkUploadV2';
import { OutlinedButton } from 'src/stories/components/Button';

// auth
import {
  ProjectEditorAccess,
  ProgramEditorAccess,
  OrganizationEditorAccess,
  EnterpriseEditorAccess,
} from 'src/auth/role-access-groups';

// hooks
import useRoles from 'src/hooks/useRoles';

// redux
import { dispatch } from 'src/redux/store';
import { useSelector } from 'react-redux';
import { TRootState } from 'src/redux/rootReducer';
import { impactDetailInitialState, setImpactDetails } from 'src/redux/slices/changeImpactDetail';
import { setIsBulkUploadOpenProject } from 'src/redux/slices/common';

// context
import { TopicsEnum } from 'src/contexts/BulkUploadModalContext';

// mock
import { noInsightContent } from 'src/_cmp_mock';
import useProject from 'src/hooks/backend/useProject';

// enums
export enum ButtonTitleEnum {
  STAKEHOLDER_GROUPS = 'stakeholder groups',
  CHANGE_IMPACT_DATA = 'change impact data',
  COMMUNICATIONS = 'communications data',
}

export const NoDataBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  flexDirection: 'column',
  padding: '64px 56px',
  gap: theme.spacing(4),
  maxWidth: 1310,
  minHeight: 260,
  background: theme.newPalette.surface[97],
  borderRadius: 24,
  width: '100%',
}));

const NoProjectData = ({
  projectId,
  programId,
  page,
  isStakeholderDataEmpty,
  isInsightsEmpty,
}: {
  projectId: string;
  programId: string;
  page: string;
  isStakeholderDataEmpty?: boolean;
  isInsightsEmpty?: boolean;
}) => {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();

  const [isEditorOnly] = useState<boolean>(() => {
    const editorRoles = [
      ProjectEditorAccess,
      ProgramEditorAccess,
      OrganizationEditorAccess,
      EnterpriseEditorAccess,
    ];
    return editorRoles.some((role) => roleProvidesAccess(role));
  });

  const { project } = useProject(programId, projectId);

  const { isBulkUploadOpenProject } = useSelector((state: TRootState) => state.common);

  const handleBulkUploadOpen = (isOpen: boolean) => dispatch(setIsBulkUploadOpenProject(isOpen));

  // TODO: This could probably be deleted
  const readAndValidateMock = async () =>
    Promise.resolve({
      validationError: [],
      jsonArray: [],
    });

  // TODO: This could probably be deleted
  const uploadCallbackMock = (data: unknown[]) => {
    // eslint-disable-next-line no-console
    console.log('Uploading data:', data);
  };

  // Determine topic based on whether or not Stakeholder Insights was uploaded first, if so, then CI and Comm can be uploaded
  let prefilledTopic;
  if (isStakeholderDataEmpty || isInsightsEmpty) {
    prefilledTopic = { value: TopicsEnum.STAKEHOLDER, label: 'Stakeholder analysis' };
  } else if (page === 'change impact analysis') {
    prefilledTopic = { value: TopicsEnum.CHANGEIMPACT, label: 'Change impact analysis' };
  } else if (page === 'change interventions') {
    prefilledTopic = { value: TopicsEnum.COMMUNICATION, label: 'Communication analysis' };
  } else {
    prefilledTopic = undefined;
  }

  const titleDescription = page;

  let buttonTitle = '';
  if (prefilledTopic?.label === 'Stakeholder analysis') {
    buttonTitle = ButtonTitleEnum.STAKEHOLDER_GROUPS;
  } else if (prefilledTopic?.label === 'Change impact analysis') {
    buttonTitle = ButtonTitleEnum.CHANGE_IMPACT_DATA;
  } else if (prefilledTopic?.label === 'Communication analysis') {
    buttonTitle = ButtonTitleEnum.COMMUNICATIONS;
  }

  const createButton = noInsightContent(
    programId,
    projectId,
    page,
    titleDescription,
    buttonTitle,
    theme
  ).createButton;

  const uploadButton = noInsightContent(
    programId,
    projectId,
    page,
    titleDescription,
    buttonTitle,
    theme
  ).uploadButton;

  const createLink = () => {
    if (buttonTitle === ButtonTitleEnum.CHANGE_IMPACT_DATA) {
      dispatch(setImpactDetails(impactDetailInitialState));
      return createButton.addImpactLink;
    }
    return createButton.addCommLink;
  };
  const isDraft = project && project?.status === 'Draft';

  const getActivePage = () => {
    if (page === 'stakeholder analysis') {
      return TopicsEnum.STAKEHOLDER;
    }

    if (page === 'change impact analysis') {
      return TopicsEnum.CHANGEIMPACT;
    }

    if (page === 'change interventions') {
      return TopicsEnum.COMMUNICATION;
    }

    return null;
  };

  return (
    <NoDataBox>
      <Box
        component="section"
        sx={{
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          marginBottom: '10px',
        }}
      >
        <SectionTitle
          title={
            noInsightContent(programId, projectId, page, titleDescription, buttonTitle, theme).title
          }
          subtitle={
            isEditorOnly
              ? isDraft
                ? noInsightContent(programId, projectId, page, titleDescription, buttonTitle, theme)
                  .descriptionRestrictedDraft
                : noInsightContent(programId, projectId, page, titleDescription, buttonTitle, theme)
                  .description
              : noInsightContent(programId, projectId, page, titleDescription, buttonTitle, theme)
                .descriptionRestricted
          }
        />

        {isEditorOnly && !isDraft && (
          <Grid container direction="row" alignItems="center">
            <Grid item key={uploadButton.buttonTitle}>
              <Box style={{ paddingTop: theme.spacing(6.25) }}>
                <OutlinedButton
                  onClick={() => handleBulkUploadOpen(true)}
                  size={'small'}
                  icon={uploadButton.buttonIcon}
                  sx={{
                    bottom: 0,
                    right: 0,
                    marginLeft: 0,
                    backgroundColor: uploadButton.backgroundColor,
                    color: uploadButton.color,
                    border: `1px solid ${uploadButton.border}`,
                    marginRight: theme.spacing(2),
                  }}
                >
                  {uploadButton.buttonTitle}
                </OutlinedButton>
              </Box>
            </Grid>

            <Grid item key={createButton.buttonTitle}>
              <Box style={{ paddingTop: theme.spacing(6.25) }}>
                {/* added condition to stakeholder groups data to hide button create as there is no current detail page for the stakeholder */}
                {!isInsightsEmpty && buttonTitle !== ButtonTitleEnum.STAKEHOLDER_GROUPS && (
                  <OutlinedButton
                    link={createLink()}
                    size={'small'}
                    icon={createButton.buttonIcon}
                    sx={{
                      bottom: 0,
                      right: 0,
                      marginLeft: 0,
                      backgroundColor: createButton.backgroundColor,
                      color: createButton.color,
                      border: `1px solid ${createButton.border}`,
                      marginRight: theme.spacing(2),
                    }}
                  >
                    {createButton.buttonTitle}
                  </OutlinedButton>
                )}
              </Box>
            </Grid>

            <BulkUploadModal
              open={isBulkUploadOpenProject}
              onClose={() => handleBulkUploadOpen(false)}
              loading={false}
              readAndValidate={readAndValidateMock}
              uploadCallback={uploadCallbackMock}
              activePage={getActivePage()}
            />
          </Grid>
        )}
      </Box>
    </NoDataBox>
  );
};

export default NoProjectData;
