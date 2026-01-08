'use client';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// hooks
import useProject from 'src/hooks/backend/useProject';

// mock
import { pageTitle } from 'src/_cmp_static';

// components
import PageContent from '@/[programId]/create-new-project/PageContent';

// auth
import { withRoleBasedGuard } from 'src/guards/RoleBasedGuard';
import { ProjectEditorAccess } from 'src/auth/role-access-groups';

// ----------------------------------------------------------------------
interface IParams {
  params: { programId: string; projectId: string };
}

function EditProject({ params }: IParams) {
  const { programId, projectId } = params;

  const { project } = useProject(programId, projectId);

  return (
    <PageLayout title={pageTitle.edit} hideFooter>
      <PageContent programId={programId} projectId={projectId} projectData={project} />
    </PageLayout>
  );
}

export default withRoleBasedGuard(EditProject, ProjectEditorAccess);
