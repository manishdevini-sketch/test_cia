// components
import PageLayout from 'src/layouts/PageLayout';

// mock
import PageContent from 'src/app/(global)/create-new-program/PageContent';

// next
import { Metadata } from 'next';

// static
import { createNewProgramTitle } from 'src/_cmp_static';

// ----------------------------------------------------------------------

export const metadata: Metadata = {
  title: createNewProgramTitle,
};

interface IParams {
  params: { programId: string; projectId: string };
}

function CreateNewProgram({ params }: IParams) {
  const { programId } = params;

  return (
    <PageLayout title="Create New Program" sx={{ paddingBottom: 15 }}>
      <PageContent programId={programId} />
    </PageLayout>
  );
}

export default CreateNewProgram;
