'use client';

// mui
import { Box, Grid, Stack, Typography, useMediaQuery, useTheme } from '@mui/material';

// next
import { useRouter } from 'next/navigation';

// components
import HoverableTypography from 'src/stories/components/MegaMenu/HoverableTypography';
import { MegaMenuNoData } from 'src/stories/components/MegaMenuNoData/MegaMenuNoData';
import { TextLink } from 'src/stories/components/Button';
import { Tooltip } from '@/stories/components/Tooltip';

// auth
import { ProgramEditorAccess } from 'src/auth/role-access-groups';

// hooks
import useRoles from 'src/hooks/useRoles';

// utils
import { PATH_PAGE } from 'src/routes/paths';
import { sortByRiskLevel } from 'src/stories/components/MegaMenu/MegaMenu';

// static
import { myProjectsLabels, noProjectsLabels } from 'src/_cmp_static/_cmp_my_projects';

// validator
import { MegaMenuProjectArray } from 'src/validator/project';

// ----------------------------------------------------------------------------------------------------------

export interface ProjectsContentProps {
  programId: string;
  handleClose: () => void;
  toggleDrawer: () => void;
  projects: MegaMenuProjectArray;
}

interface IProjectText {
  content: string;
  link: string;
  handleSelectProject: (link: string) => void;
  projectLength: number;
}

const ProjectText = ({ content, link, handleSelectProject, projectLength }: IProjectText) => {
  const theme = useTheme();
  const truncatedTitle = (title: string) =>
    title.length > 100 ? (
      <Tooltip title={title} filteredPlacement="top-end" arrow size="small">
        <span>{title}</span>
      </Tooltip>
    ) : (
      title
    );

  return (
    <HoverableTypography
      tabIndex={0}
      sx={{
        ...theme.newTypography.label.regular.s,
        padding: theme.spacing(2, 2.5, 2, 2.5),
        color: theme.newPalette.neutrals[40],
        overflow: 'hidden',
        whiteSpace: 'normal',
        wordwrap: 'break-word',
        height: theme.spacing(8),
        alignItems: 'center',
        display: 'flex',
        width: projectLength <= 6 ? '50%' : '100%',
      }}
      onKeyDown={(e) => {
        if (e.code === 'Enter') {
          handleSelectProject(link);
        }
      }}
      onClick={(e) => {
        (e.target as HTMLAnchorElement).href = link;
        handleSelectProject(link);
      }}
    >
      <Stack
        style={{
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'normal',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          wordBreak: 'break-word',
        }}
      >
        {content ? truncatedTitle(content) : ''}
      </Stack>
    </HoverableTypography>
  );
};

const ProjectsContent = ({
  programId,
  handleClose,
  toggleDrawer,
  projects,
}: ProjectsContentProps) => {
  const theme = useTheme();
  const router = useRouter();
  const { roleProvidesAccess } = useRoles();

  const compareProjectTitle = (a, b) =>
    a.title.localeCompare(b.title, undefined, { numeric: true, sensitivity: 'base' });
  const sortedProjects = projects ? sortByRiskLevel(projects).sort(compareProjectTitle) : [];
  const handleSelectProject = (link: string) => {
    handleClose();
    router.push(link);
  };

  const isLargeOrExtraLargeScreen = useMediaQuery(theme.breakpoints.up('lg'));
  const formattedSortedProjects = sortedProjects.slice(0, isLargeOrExtraLargeScreen ? 12 : 6);

  const projectListGrid = formattedSortedProjects.length <= 6 ? 12 : 6;

  return projects?.length === 0 ? (
    roleProvidesAccess(ProgramEditorAccess) ? (
      <MegaMenuNoData
        programId={programId}
        isProject
        isProgramEditor
        toggleDrawer={toggleDrawer}
        buttonTitle={noProjectsLabels.createNewProject}
        hasIcon
      />
    ) : (
      <MegaMenuNoData
        programId={programId}
        isProject
        isProgramEditor={false}
        toggleDrawer={toggleDrawer}
        description={myProjectsLabels.description}
        hasIcon
      />
    )
  ) : (
    <Stack justifyContent="space-between" alignItems="flex-start" sx={{ height: '492px' }}>
      <Grid container>
        {formattedSortedProjects.map((project) => (
          <Grid item lg={projectListGrid} md={12} key={project.id}>
            <ProjectText
              content={project.title}
              link={`${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${project.id}`}
              handleSelectProject={handleSelectProject}
              projectLength={formattedSortedProjects.length}
            />
          </Grid>
        ))}
      </Grid>
      <Box sx={{ padding: theme.spacing(0, 0, 4, 2.5) }}>
        {projects && projects.length > 0 ? (
          <TextLink
            href={`${PATH_PAGE.cmpMyPrograms}/${programId}`}
            icon="ph:arrow-right-bold"
            onClick={handleClose}
          >
            View all projects ({projects?.length})
          </TextLink>
        ) : null}
      </Box>
    </Stack>
  );
};

export default ProjectsContent;
