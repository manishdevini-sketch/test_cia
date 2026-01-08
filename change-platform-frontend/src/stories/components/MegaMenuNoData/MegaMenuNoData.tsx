'use client';

// mui
import { Stack, Typography, styled } from '@mui/material';

// components
import { FilledButton } from 'src/stories/components/Button';

// assets
import { NoDataMenuIllustration } from 'src/assets';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// static
import { noProgramsLabels, noProjectsLabels } from 'src/_cmp_static';

// routes
import { PATH_PAGE } from 'src/routes/paths';

//----------------------------------------------------------------------------------

const StyledStack = styled(Stack)(({ theme }) => ({
  justifyContent: 'center',
  alignItems: 'center',
  textAlign: 'center',
  padding: theme.spacing(15.5, 14.75, 10, 14.75),
  borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
  backgroundColor: theme.newPalette.common.white,
}));

const StyledDescription = styled(Typography)(({ theme }) => ({
  color: theme.newPalette.neutrals[30],
  fontFamily: theme.typography.fontFamily,
  ...theme.newTypography.body.regular.m,
}));

interface IMegaMenuNoDataCard {
  hasIcon?: boolean;
  description?: string;
  buttonTitle?: string;
  buttonIcon?: string;
  toggleDrawer?: () => void;
  isProject?: boolean;
  isProgramEditor?: boolean;
  programId?: string;
  isCreateNewProgram?: boolean;
}

export const MegaMenuNoData = ({
  hasIcon,
  buttonTitle,
  buttonIcon,
  description,
  isProject,
  isProgramEditor,
  programId,
  toggleDrawer,
  isCreateNewProgram,
}: IMegaMenuNoDataCard) => {
  const { handleEmailClick } = useContactSupport();

  const createProgramProjectLink = isCreateNewProgram
    ? `${PATH_PAGE.createNewProgram}`
    : `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.createNewProject}`;

  return (
    <StyledStack>
      {hasIcon && <NoDataMenuIllustration sx={{ width: '100px', height: '100px' }} />}

      {/* Case - isProgramEditor is true */}

      {isProgramEditor && isProject && (
        <StyledDescription mb={4} style={{ whiteSpace: 'pre-line' }}>
          {description || noProjectsLabels.createProjectEditorAccess}
        </StyledDescription>
      )}

      {buttonTitle && isProgramEditor && isProject && (
        <FilledButton
          icon={'ic:outline-add'}
          link={createProgramProjectLink}
          endIcon={buttonIcon}
          size={'medium'}
          onClick={() => toggleDrawer?.()}
        >
          {buttonTitle}
        </FilledButton>
      )}

      {/* Case - isProgramEditor is false */}
      {(!isProgramEditor || !isProject) && (
        <StyledDescription mb={4} style={{ whiteSpace: 'pre-line' }}>
          {description ||
            (isProject
              ? noProjectsLabels.createProjectNoAccess
              : noProgramsLabels.createProgramNoAccess)}
        </StyledDescription>
      )}

      {buttonTitle && (!isProgramEditor || !isProject) && (
        <FilledButton
          onClick={() => {
            handleEmailClick();
            toggleDrawer?.();
          }}
          endIcon={buttonIcon}
          size={'medium'}
        >
          {buttonTitle}
        </FilledButton>
      )}
    </StyledStack>
  );
};
