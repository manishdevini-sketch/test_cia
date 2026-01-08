// layout
import PageLayout from 'src/layouts/PageLayout';

// page
import PageContent from '@/[programId]/create-new-project/PageContent';

// next
import { Metadata } from 'next';

// static
import { createNewProjectTitle } from 'src/_cmp_static';

//  -------------------------------------------------------------------

export const metadata: Metadata = {
  title: createNewProjectTitle,
};

interface IParams {
  params: { programId: string; projectId: string };
}

function CreateNewProject({ params }: IParams) {
  const { programId, projectId } = params;

  return (
    <PageLayout title="Create New Project" sx={{ paddingBottom: 15 }}>
      <PageContent programId={programId} projectId={projectId} />
    </PageLayout>
  );
}

export default CreateNewProject;
