'use client';

// next
import Image from 'next/image';

// @mui
import { Typography, Paper, useTheme } from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';

export interface ReroutePaperProps {
  content: {
    description: string;
  };
  image?: {
    imageIcon: string;
    imageStyle?: any;
  };
  button?: {
    text: string;
    handleClick: any;
    icon: string;
  };
}

export default function ReroutePaper({ content, image, button }: ReroutePaperProps) {
  const theme = useTheme();
  return (
    <Paper
      sx={{
        width: '370px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 3,
        boxShadow: theme.customShadows.z12,
        backgroundColor: theme.newPalette.surface[96],
        position: 'relative',
      }}
    >
      <Typography component="p" sx={{ ...theme.newTypography.body.regular.s }}>
        {content.description}
      </Typography>
      {button ? (
        <OutlinedButton
          icon={button?.icon}
          onClick={button?.handleClick}
          sx={{
            marginTop: 4,
            width: 'fit-content',
          }}
        >
          {button?.text}
        </OutlinedButton>
      ) : null}
      {image ? (
        <div
          style={{
            ...image.imageStyle,
            display: 'grid',
            marginLeft: 'auto',
          }}
        >
          <Image src={image.imageIcon} alt="React" height={50} width={125} />
        </div>
      ) : null}
    </Paper>
  );
}
