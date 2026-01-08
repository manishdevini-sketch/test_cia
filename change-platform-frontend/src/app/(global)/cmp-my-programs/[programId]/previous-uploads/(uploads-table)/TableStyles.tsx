// @mui
import { Typography, TypographyProps, styled } from '@mui/material';

// components
import { CellStyleProps, shortenToDisplayLen } from 'src/stories/components/CustomTable';

// @types
import { UploadStatus, UploadTableRow } from 'src/@types/upload';

const cellOneStyle = {
  width: `${100 / 6}%`,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};
const cellTwoStyle = {
  width: `${100 / 3}%`,
  overflow: 'hidden',
  textOverflow: 'ellipsis',
};

interface StyledTypographyProps extends TypographyProps {
  status: string;
}
const StyledTypography = styled(Typography)<StyledTypographyProps>(({ status, theme }) => ({
  color:
    status === UploadStatus.Success
      ? theme.palette.cmp.statelayersoldSuccessDefault
      : theme.palette.cmp.statelayersoldWarningDefault,
}));

export const cellStyles: CellStyleProps<UploadTableRow> = {
  fileName: {
    cellStyle: cellTwoStyle,
    format: (text: string | undefined) => shortenToDisplayLen(text, 'fileName'),
  },
  status: {
    cellStyle: cellOneStyle,
    format: (value: string | undefined) => (
      <StyledTypography variant="body1" status={value as UploadStatus}>
        {shortenToDisplayLen(value as string, 'status')}
      </StyledTypography>
    ),
  },
};
