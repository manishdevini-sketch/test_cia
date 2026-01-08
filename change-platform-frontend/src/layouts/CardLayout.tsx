// react
import { ReactNode } from 'react';
import { useTheme } from '@mui/material/styles';

// @mui
import { Box, Typography } from '@mui/material';

interface IProps {
  children: ReactNode;
  title: string;
}

function CardLayout({ children, title }: IProps) {
  const theme = useTheme();
  return (
    <Box
      sx={{
        width: '466px',
        backgroundColor: theme.palette.grey[0],
        padding: '20px 16px',
        borderRadius: '8px',
        boxShadow: '0px 12px 24px -4px rgba(145, 158, 171, 0.16)',
      }}
    >
      <Typography sx={{ fontSize: '18px', fontWeight: 400 }}>{title}</Typography>
      {children}
    </Box>
  );
}

export default CardLayout;
