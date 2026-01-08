'use client';

// components
import { PageHeader } from 'src/stories/components/PageHeader';

// static
import { communicationsHeader } from 'src/_cmp_static';

// mui
import { Box } from '@mui/system';

const CEPageHeader = () => (
  <Box mt={5}>
    <PageHeader title={communicationsHeader.title} description={communicationsHeader.description} />
  </Box>
);

export default CEPageHeader;
