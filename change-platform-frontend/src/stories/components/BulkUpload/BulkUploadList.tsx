// @mui
import { Typography, Box, SxProps } from '@mui/material';

// mock
import { bulkUploadMethods } from 'src/_cmp_mock';

// components
import BulkUploadCard, { IBulkUploadCardData } from 'src/stories/components/Card/BulkUploadCard';

interface IBulkUploadList {
  twice: boolean;
  bulkUploadActions: IBulkUploadCardData[];
  sx?: SxProps;
}

export const BulkUploadList = ({ twice, bulkUploadActions, sx }: IBulkUploadList) => (
  <Box sx={{ ...sx }}>
    <Typography variant="h3" component="h3">
      {bulkUploadMethods.title}
    </Typography>
    <Typography variant="body2" component="p" sx={{ mt: 1.5, maxWidth: '50%' }}>
      {bulkUploadMethods.subTitle}
    </Typography>
    <Box
      sx={{
        mt: 6.5,
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-between',
        columnGap: 6.5,
      }}
    >
      {bulkUploadActions.map((card) => (
        <BulkUploadCard key={card.id} cardData={card} />
      ))}
    </Box>
    {twice && (
      <Box
        sx={{
          mt: 6.5,
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between',
          columnGap: 6.5,
        }}
      >
        {bulkUploadActions &&
          bulkUploadActions.map((card) => <BulkUploadCard key={card.id} cardData={card} />)}
      </Box>
    )}
  </Box>
);
