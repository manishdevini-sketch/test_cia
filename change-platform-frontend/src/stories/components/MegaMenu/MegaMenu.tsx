'use client';

// react
import { useState, useEffect } from 'react';

// @mui
import { Box, Fade, Grid, Stack, SxProps, Typography, useTheme } from '@mui/material';

// components
import { TextLink } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';
import HoverableTypography from 'src/stories/components/MegaMenu/HoverableTypography';
import ProjectsContent, {
  ProjectsContentProps,
} from 'src/stories/components/MegaMenu/ProjectsContent';
import { MegaMenuNoData } from 'src/stories/components/MegaMenuNoData/MegaMenuNoData';
import { Tooltip } from '@/stories/components/Tooltip';
import LoadingAnimationElement from '@/stories/components/ChatRow/LoadingAnimationElement';

// layouts
import ProgramSubNavbar from 'src/layouts/global/Header/ProgramSubNavbar';

// routes
import { PATH_PAGE } from 'src/routes/paths';

// constants
import { RiskLikelihood } from 'src/constants/changeImpact';

// auth
import { OrganizationEditorAccess } from 'src/auth/role-access-groups';

// hooks
import useRoles from 'src/hooks/useRoles';

// static
import { noProgramsLabels } from 'src/_cmp_static/_cmp_my_programs';

// validator
import { MegaMenuProgramArray } from 'src/validator/program';
import { MegaMenuProjectArray } from 'src/validator/project';

//-----------------------------------------------------------------------
export interface MegaMenuProps extends ProjectsContentProps {
  handleMouseEnter: (id: string) => void;
  activeProgram: string;
  programs: MegaMenuProgramArray;
  isLoadingPrograms?: boolean;
  errorPrograms?: string;
  fetchFailed?: boolean;
  currentRoute?: string;
  sx?: SxProps;
}

interface IMenuText {
  content: string;
  id: string;
  handleMouseEnter: (id: string) => void;
  isActive: boolean;
  handleClick: (id: string) => void;
  isProjectClicked: boolean;
  sx?: SxProps;
}

const MenuText = ({
  content,
  id,
  handleMouseEnter,
  isActive,
  handleClick,
  isProjectClicked,
  sx,
}: IMenuText) => {
  const theme = useTheme();
  return (
    <HoverableTypography
      tabIndex={0}
      sx={{
        ...theme.newTypography.body.regular.m,
        color: theme.newPalette.neutrals[20],
        padding: theme.spacing(2.5, 0, 2.5, 2.5),
        borderBottom: `1px solid ${theme.newPalette.neutrals[90]}`,
        display: 'flex',
        backgroundColor: isActive ? theme.newPalette.neutrals[90] : 'transparent',
      }}
      onKeyDown={(e) => {
        if (e.code === 'Enter') {
          handleClick(id);
        }
      }}
      onClick={() => handleClick(id)}
      onMouseOver={() => {
        if (!isProjectClicked) {
          handleMouseEnter(id);
        }
      }}
    >
      <Stack
        style={{
          display: 'block',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          width: '90%',
        }}
        sx={{ ...sx }}
      >
        {content}
      </Stack>
      <Iconify
        icon={'ic:round-keyboard-arrow-right'}
        sx={{
          opacity: 0.8,
          fontSize: theme.spacing(3),
          marginRight: theme.spacing(2),
          transition: 'transform 0.3s ease',
        }}
      />
    </HoverableTypography>
  );
};

export const sortByRiskLevel = (objects: MegaMenuProjectArray | MegaMenuProgramArray) => {
  if (!Array.isArray(objects)) {
    return [];
  }
  if (objects.length <= 1) {
    return [...objects];
  }

  // create a copy of the array
  const objectsCopy = [...objects];

  return objectsCopy.sort((a, b) => {
    const indexA =
      a.riskLevel && RiskLikelihood[a.riskLevel] !== undefined
        ? RiskLikelihood[a.riskLevel]
        : 'Unknown';
    const indexB =
      b.riskLevel && RiskLikelihood[b.riskLevel] !== undefined
        ? RiskLikelihood[b.riskLevel]
        : 'Unknown';
    if (indexA === 'Unknown' && indexB !== 'Unknown') {
      return 1;
    }
    if (indexA !== 'Unknown' && indexB === 'Unknown') {
      return -1;
    }

    // Higher risk level first
    if (indexA !== indexB) {
      return indexB.localeCompare(indexA);
    }

    // Secondary sort by title if risk levels are equal
    return a.title.localeCompare(b.title);
  });
};

const truncatedTitle = (title: string) =>
  title.length > 100 ? (
    <Tooltip title={title} filteredPlacement="top-end" arrow size="small">
      <span>{title}</span>
    </Tooltip>
  ) : (
    title
  );

const MegaMenu = ({
  handleClose,
  activeProgram,
  handleMouseEnter,
  toggleDrawer,
  programs,
  isLoadingPrograms,
  errorPrograms,
  fetchFailed,
  currentRoute,
  sx,
}: MegaMenuProps) => {
  const theme = useTheme();
  const { roleProvidesAccess } = useRoles();

  const [activeMenuItem, setActiveMenuItem] = useState<string | null>(null);
  const [isProjectClicked, setIsProjectClicked] = useState<boolean>(false); // Track if a project is clicked

  const handleClick = (id: string) => {
    setActiveMenuItem(id);
    handleMouseEnter(id);
    setIsProjectClicked(true);
  };

  useEffect(() => {
    if (programs.length === 1) {
      handleClick(programs[0].id);
    }
  }, [programs]);

  let filteredPrograms = programs;
  if (!isLoadingPrograms && !errorPrograms && !fetchFailed) {
    // Filter out draft programs
    filteredPrograms = programs.filter(
      (program) => program.status !== 'Draft' && program.status !== null
    );
    filteredPrograms = sortByRiskLevel(filteredPrograms) as MegaMenuProgramArray;
    filteredPrograms = filteredPrograms.slice(0, 6);
  }

  // Find the active program object
  const activeProgramObject = filteredPrograms.find((program) => program.id === activeProgram);
  const noPrograms = programs.length === 0;

  // Create a final description string with a newline character
  const splitDescription = noProgramsLabels.subHeader.split('been');
  const finalDescription = `${splitDescription[0]}been \n${splitDescription[1]}`;

  return (
    <Grid container alignItems={'center'} justifyContent={'start'} sx={sx}>
      <Grid container spacing={1} marginBottom={3} marginLeft={1.5}>
        <Fade in timeout={1400}>
          <Grid item xl={noPrograms ? 12 : 6} lg={noPrograms ? 12 : 6} xs={noPrograms ? 12 : 8}>
            <Typography
              sx={{
                ...theme.newTypography.title.h3,
                fontWeight: 500,
              }}
            >
              Programs
            </Typography>
            <Typography
              sx={{
                ...theme.newTypography.label.regular.s,
                color: theme.newPalette.neutrals[50],
              }}
            >
              by risk level
            </Typography>
          </Grid>
        </Fade>
        {programs.length >= 0 && (
          <Grid item lg={6} xs={4}>
            {activeProgram && (
              <Typography
                sx={{
                  ...theme.newTypography.title.h3,
                  fontWeight: 500,
                }}
              >
                Projects
              </Typography>
            )}
            {activeProgram && (
              <Typography
                sx={{
                  ...theme.newTypography.label.regular.s,
                  color: theme.newPalette.neutrals[50],
                }}
              >
                by risk level
              </Typography>
            )}
          </Grid>
        )}
      </Grid>
      {programs.length === 0 && !isLoadingPrograms ? (
        <Grid item xs={12}>
          <Box
            sx={{
              mr: 2,
              height: theme.spacing(61.5),
              position: 'relative',
              borderTop: '1px solid',
              borderBottom: '1px solid',
              borderColor: theme.newPalette.neutrals[90],
            }}
          >
            {roleProvidesAccess(OrganizationEditorAccess) ? (
              <MegaMenuNoData
                hasIcon
                isProject
                isProgramEditor
                isCreateNewProgram
                toggleDrawer={toggleDrawer}
                buttonTitle={noProgramsLabels.createProgram}
                description={finalDescription}
              />
            ) : (
              <MegaMenuNoData
                hasIcon
                isProject={false}
                isProgramEditor={false}
                toggleDrawer={toggleDrawer}
                description={finalDescription}
              />
            )}
          </Box>
        </Grid>
      ) : (
        <Grid container justifyContent="start">
          <Grid
            item
            xl={3}
            lg={3}
            xs={4}
            sx={{
              height: theme.spacing(61.5),
            }}
          >
            <Fade in timeout={1400}>
              <Box
                mr={2}
                sx={{
                  borderTop: '1px solid',
                  borderColor: theme.newPalette.neutrals[90],
                  height: theme.spacing(61.5),
                  position: 'relative',
                }}
              >
                {isLoadingPrograms ? (
                  <Typography sx={{ ...theme.newTypography.body.regular.m }}>
                    Loading programs...
                  </Typography>
                ) : errorPrograms || (fetchFailed && !isLoadingPrograms) ? (
                  <Typography sx={{ ...theme.newTypography.body.regular.m }}>
                    {noProgramsLabels.noProgramsError}
                  </Typography>
                ) : (
                  filteredPrograms.map((program) => (
                    <MenuText
                      key={program.id}
                      content={program.title}
                      id={program.id}
                      handleMouseEnter={handleMouseEnter}
                      isActive={activeMenuItem === program.id}
                      handleClick={handleClick}
                      isProjectClicked={isProjectClicked}
                      sx={{ cursor: activeMenuItem === program.id ? 'default' : 'pointer' }}
                    />
                  ))
                )}
                <Box
                  sx={{
                    padding: theme.spacing(2.5, 0, 0, 2.5),
                    bottom: theme.spacing(4),
                    position: 'absolute',
                  }}
                >
                  <TextLink
                    href={`${PATH_PAGE.cmpMyPrograms}`}
                    icon="ph:arrow-right-bold"
                    onClick={handleClose}
                  >
                    {isLoadingPrograms
                      ? `Loading Programs...`
                      : `View all Programs (${programs.length})`}
                  </TextLink>
                </Box>
              </Box>
            </Fade>
          </Grid>

          <Grid
            item
            xl={3}
            lg={3}
            xs={4}
            sx={{
              minHeight: theme.spacing(61.5),
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <Box
              mr={2}
              sx={{
                borderTop: '1px solid',
                borderBottom: '1px solid',
                borderColor: activeProgram ? theme.newPalette.neutrals[90] : 'transparent',
                height: '100%',
                paddingRight: theme.spacing(1.25),
                flexGrow: 1,
                display: 'flex',
                flexDirection: 'column',
              }}
            >
              {activeProgram ? (
                <Stack
                  justifyContent="space-between"
                  alignItems="flex-start"
                  sx={{ padding: theme.spacing(2.5), flexGrow: 1, mb: 2 }}
                >
                  <Box>
                    <Typography
                      sx={{
                        ...theme.newTypography.title.h5,
                        lineHeight: '24px',
                        display: '-webkit-box',
                        WebkitLineClamp: 5,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        wordBreak: 'normal',
                        overflowWrap: 'anywhere',
                      }}
                    >
                      {/* program title */}
                      {activeProgramObject ? truncatedTitle(activeProgramObject.title) : ''}
                    </Typography>
                    <Typography
                      mt={2}
                      sx={{
                        ...theme.newTypography.label.regular.s,
                        display: '-webkit-box',
                        WebkitLineClamp: 5,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {/* program description */}
                      {activeProgramObject ? activeProgramObject.description : ''}
                    </Typography>
                  </Box>
                  <ProgramSubNavbar
                    programs={programs}
                    currentRoute={currentRoute as string}
                    programId={activeProgramObject?.id as string}
                    isLoadingProgram={isLoadingPrograms}
                    isMegaMenu
                    onClick={() => handleClose()}
                    tooltipPlacement="right"
                    tooltipSx={{
                      marginLeft: `-${theme.spacing(0.7)} !important`,
                    }}
                  />
                </Stack>
              ) : (
                // no active program
                <div />
              )}
            </Box>
          </Grid>
          {isLoadingPrograms ? (
            <LoadingAnimationElement />
          ) : (
            activeProgram && (
              <Grid
                item
                xl={6}
                lg={6}
                xs={4}
                sx={{
                  borderTop: '1px solid',
                  borderBottom: '1px solid',
                  borderColor: activeProgram ? theme.newPalette.neutrals[90] : 'transparent',
                  height: theme.spacing(61.5),
                }}
              >
                <ProjectsContent
                  programId={activeProgram}
                  toggleDrawer={toggleDrawer}
                  handleClose={handleClose}
                  projects={activeProgramObject?.projects ? activeProgramObject?.projects : []}
                />
              </Grid>
            )
          )}
        </Grid>
      )}
    </Grid>
  );
};

export default MegaMenu;
