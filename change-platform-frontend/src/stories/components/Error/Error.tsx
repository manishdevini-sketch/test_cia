// react
import { ReactNode } from 'react';
// mui
import { Stack, Grid } from '@mui/material';

// path
import { PATH_PAGE } from 'src/routes/paths';

// components
import { PageHeader } from 'src/stories/components/PageHeader';

import SearchFolderIcon from 'src/icons/searchFolderIcon';
import { FilledButton } from 'src/stories/components/Button';
import { Container } from '@mui/system';

export interface ErrorProps {
  title: string;
  description: ReactNode;
  buttonText: string;
}

export default function Error({ title, description, buttonText }: ErrorProps) {
  return (
    <Container>
      <Grid mt={7}>
        <Stack rowGap={5}>
          <SearchFolderIcon />
          <PageHeader title={title} description={description} />
          {/* TODO: Change to a dynamic programId or to just /cmp-my-programs after showcase release */}
          <FilledButton link={`${PATH_PAGE.cmpMyPrograms}`} sx={{ textTransform: 'none' }}>
            {buttonText}
          </FilledButton>
        </Stack>
      </Grid>
    </Container>
  );
}
