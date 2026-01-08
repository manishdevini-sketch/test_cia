'use client';

// layouts
import PageLayout from 'src/layouts/PageLayout';

// mock
import { pageTitle } from 'src/_cmp_static';

// components
import PageContent from 'src/app/(global)/create-new-program/PageContent';
import { withRoleBasedGuard } from 'src/guards/RoleBasedGuard';
import { ProgramEditorAccess } from 'src/auth/role-access-groups';

// hooks
import useProgram from 'src/hooks/backend/useProgram';

// validator
import { ProgramData } from 'src/validator/program';

// ----------------------------------------------------------------------
interface IParams {
  params: { programId: string; projectId: string };
}

function EditProgram({ params }: IParams) {
  const { programId } = params;
  const { program } = useProgram(programId);

  return (
    <PageLayout title={pageTitle.edit} hideFooter>
      <PageContent programId={programId} programData={program as ProgramData} />
    </PageLayout>
  );
}

export default withRoleBasedGuard(EditProgram, ProgramEditorAccess);
