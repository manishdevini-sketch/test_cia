'use-client';

// mui
import { Grid, Stack, SxProps, Typography, useTheme, styled } from '@mui/material';

// react
import { useCallback, useState } from 'react';

// components
// import { BulkUpload, IBulkUpload } from 'src/stories/components/BulkUpload/BulkUpload';
import { LogoUpload, ILogoUpload } from 'src/stories/components/BulkUpload/LogoUpload';
import { Tooltip } from '@/stories/components/Tooltip';

import { shortenToDisplayLength } from 'src/utils/shortenToDisplayLength';

// context
import { TemplatesMap, useBulkUploadModal } from 'src/contexts/BulkUploadModalContext';

export interface IClientLogo extends ILogoUpload {
  shouldShowModalContent?: boolean;
  sx?: SxProps;
}

export const ClientLogo = ({
  // state,
  file,
  loading,
  // readAndValidate,
  uploadCallback,
  bulkUploadSx,
}: IClientLogo) => {
  const theme = useTheme();

  const { selectedAdminTemplate } = useBulkUploadModal();

  const [uploadOverride, setUploadOverride] = useState(false);
  const truncatedTitle = (title: string) =>
    title.length > 40 ? (
      <Tooltip title={title} filteredPlacement="top-end" arrow size="small">
        {shortenToDisplayLength(title, 40)}
      </Tooltip>
    ) : (
      title
    );

  return (
    <>
      <Typography variant="largeGraphTitle" sx={{ lineHeight: theme.spacing(3.5) }}>
        {truncatedTitle(TemplatesMap[selectedAdminTemplate].value)}
      </Typography>

      <Stack width={'100%'}>
        <LogoUpload
          loading={loading}
          uploadCallback={uploadCallback}
          file={file}
          bulkUploadSx={bulkUploadSx}
          setUploadOverride={setUploadOverride}
          projectId={selectedAdminTemplate}
        />
      </Stack>
    </>
  );
};
