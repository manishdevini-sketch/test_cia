'use client';

// mui
import { Stack } from '@mui/material';

// next
import { usePathname } from 'next/navigation';

// components
import ProgramForm from '@/cmp-my-programs/(program-form)/ProgramForm';
import { Breadcrumbs } from 'src/stories/components/BreadCrumbs';

// static data
import { breadCrumbsTitle } from 'src/_cmp_static';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// validator
import { ProgramData } from 'src/validator/program';

// hooks
import useProgram from 'src/hooks/backend/useProgram';

interface IPageContent {
  programId: string;
  programData?: ProgramData;
}

const PageContent = ({ programId, programData }: IPageContent) => {
  const pathname = usePathname();

  const isEditMode =
    pathname?.includes(PATH_PAGE.createNewProgram) || pathname?.includes(PATH_PAGE.editProgram);

  const isCreateNewProgram = pathname?.includes(PATH_PAGE.createNewProgram);

  const { program, isLoadingProgram, isValidatingProgram } = useProgram(programId);
  const { title } = program;

  return (
    <>
      <Breadcrumbs
        links={[
          {
            name: breadCrumbsTitle.myPrograms,
            href: `${PATH_PAGE.cmpMyPrograms}`,
          },
          ...(!isCreateNewProgram
            ? [
                {
                  name: isLoadingProgram || isValidatingProgram ? '...' : title,
                  href: `${PATH_PAGE.cmpMyPrograms}/${programId}`,
                },
                {
                  name: breadCrumbsTitle.edit,
                },
              ]
            : [
                {
                  name: breadCrumbsTitle.add,
                },
              ]),
        ]}
      />
      <Stack rowGap={8}>
        <ProgramForm
          activeProgramId={programId}
          programData={programData}
          isEditMode={!!isEditMode}
          isCreateNewProgram={!!isCreateNewProgram}
        />
      </Stack>
    </>
  );
};

export default PageContent;
