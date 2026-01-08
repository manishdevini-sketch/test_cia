'use client';

// react
import React from 'react';

// mui
import { Stack } from '@mui/material';

// next
import { usePathname } from 'next/navigation';

// components
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';
import ProjectForm from '@/[programId]/cmp-my-projects/(project-form)/ProjectForm';

// mock
import { projectBreadCrumbsTitle } from 'src/_cmp_static/_cmp_project_form';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// types
import { Project } from 'src/validator/project';

// hooks
import useProgram from 'src/hooks/backend/useProgram';
import useProject from 'src/hooks/backend/useProject';

// auth
import { withRoleBasedGuard } from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// ----------------------------------------------------------------------
interface IPageContent {
  programId: string;
  projectId?: string;
  projectData?: Project;
}

const PageContent = ({ programId, projectId, projectData }: IPageContent) => {
  const pathname = usePathname();

  const isEditMode =
    pathname?.includes(PATH_PAGE.createNewProject) || pathname?.includes(PATH_PAGE.editProject);

  const isCreateNewProject = pathname?.includes(PATH_PAGE.createNewProject);

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(programId);

  const { project, isLoadingProject, isValidatingProject } = useProject(programId, projectId);

  return (
    <>
      <Breadcrumbs
        links={[
          { name: projectBreadCrumbsTitle.myPrograms, href: PATH_PAGE.cmpMyPrograms },

          {
            name: isLoadingProgram || isValidatingProgram ? '...' : program?.title,
            href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
          },

          ...(!isCreateNewProject
            ? [
                {
                  name:
                    isLoadingProject || isValidatingProject ? '...' : `Project: ${project.title}`,
                  href: `${PATH_PAGE.cmpMyPrograms}/${programId}${PATH_PAGE.cmpMyProjects}/${projectId}`,
                },
                { name: projectBreadCrumbsTitle.edit },
              ]
            : [{ name: projectBreadCrumbsTitle.add }]),
        ]}
      />
      <Stack rowGap={8}>
        {/* Commented because it's not included in the showcase release */}
        {/* 
        <OutlinedButton size="small" link={`${PATH_PAGE.cmpMyPrograms}`} icon={'ep:arrow-left'}>
          Back
        </OutlinedButton>
        */}
        <ProjectForm
          activeProgramId={programId}
          projectData={projectData as Project}
          isEditMode={!!isEditMode}
          isCreateNewProject={!!isCreateNewProject}
        />
      </Stack>
    </>
  );
};

export default withRoleBasedGuard(PageContent, ProjectEditorAccess);
