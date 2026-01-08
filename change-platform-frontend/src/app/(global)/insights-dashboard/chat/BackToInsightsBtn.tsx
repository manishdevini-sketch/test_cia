// @mui
import ArrorBackOutlined from '@mui/icons-material/ArrowBackOutlined';
import { Box, Typography, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';

interface IBackToInsightsBtnProps {
  onClick: () => void;
}

export const BackToInsightsBtn = ({ onClick }: IBackToInsightsBtnProps) => {
  const theme = useTheme();

  return (
    <Box
      component="div"
      sx={{
        display: 'flex',
        width: '100%',
        justifyContent: 'end',
        marginTop: 'auto',
        paddingTop: '24px',
      }}
    >
      <OutlinedButton
        sx={{
          width: '182px',
          height: '32px',
          padding: '7px 12px',
          ...theme.typography.headlineLabelMediumMedium,
          color: '#313034',
          border: '1px solid #98979B',
          textTransform: 'none',
        }}
        onClick={onClick}
      >
        <ArrorBackOutlined sx={{ marginRight: '6px', width: '16px', fontSize: '16px' }} />
        <Typography
          sx={{
            ...theme.typography.labelMedium,
          }}
        >
          Back to dashboard
        </Typography>
      </OutlinedButton>
    </Box>
  );
};
