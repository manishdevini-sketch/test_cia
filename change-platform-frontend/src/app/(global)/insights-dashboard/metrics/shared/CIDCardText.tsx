import { Stack, styled, SxProps, Typography, useTheme } from '@mui/material';

interface ICardText {
  label: string;
  value: string | number;
  sx?: SxProps;
  labelSx?: SxProps;
}
const StyledTypography = styled(Typography)(({ theme }) => ({
  ...theme.newTypography.label.regular.s,
  color: theme.newPalette.grey[40],
  overflow: 'hidden',
  textOverflow: 'ellipsis',
  WebkitLineClamp: 1,
}));

export default function CardText({ label, value, sx, labelSx }: ICardText) {
  const theme = useTheme();
  return (
    <Stack
      direction="row"
      alignItems="center"
      justifyContent="space-between"
      sx={{ borderBottom: `1px solid ${theme.newPalette.grey[90]}`, height: 42, ...sx }}
    >
      <StyledTypography sx={{ ...labelSx }}>{label}</StyledTypography>
      <Typography
        sx={{
          ...theme.newTypography.label.regular.s,
          color: theme.newPalette.grey[20],
          textTransform: 'none',
        }}
      >
        {value}
      </Typography>
    </Stack>
  );
}
