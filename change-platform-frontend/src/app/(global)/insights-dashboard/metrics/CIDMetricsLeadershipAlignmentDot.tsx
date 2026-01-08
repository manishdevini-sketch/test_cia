import { Box } from '@mui/material';

export function CIDMetricsLeadershipAlignmentDot({ dotColor }) {
  return (
    <Box
      sx={{
        height: '8px',
        width: '8px',
        backgroundColor: dotColor,
        borderRadius: '50%',
        display: 'inline-block',
      }}
    />
  );
}
