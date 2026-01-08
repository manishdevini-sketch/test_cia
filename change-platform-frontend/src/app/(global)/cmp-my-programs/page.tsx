// layout
import PageLayout from 'src/layouts/PageLayout';

// components
import MyPrograms from 'src/app/(global)/cmp-my-programs/MyPrograms';

// static
import { myProgramsTitle } from 'src/_cmp_static';

// next
import { Metadata } from 'next';

//  --------------------------------------------------------------------

export const metadata: Metadata = {
  title: myProgramsTitle,
};

async function CmpHomePage() {
  return (
    <PageLayout title="CMP Home">
      <MyPrograms />
    </PageLayout>
  );
}

export default CmpHomePage;
