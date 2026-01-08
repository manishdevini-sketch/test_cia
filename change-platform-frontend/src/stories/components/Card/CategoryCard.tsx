'use client';

// mui
import {
  useTheme,
  SxProps,
  Card,
  Typography,
  CardContent,
  CardActions,
  Stack,
} from '@mui/material';

// components
import { OutlinedButton } from 'src/stories/components/Button';
import { Iconify } from 'src/stories/components/Iconify';

interface ICategoryCardData {
  title: string;
  description: string;
  pillText: string;
}

export interface ICategoryCardProps {
  cardData: ICategoryCardData;
  icon: string;
  sx?: SxProps;
  handleClick?: (index: number) => void;
  index?: number;
}

const CategoryCard = ({ cardData, icon, sx, handleClick, index }: ICategoryCardProps) => {
  const { title, description, pillText } = cardData;
  const theme = useTheme();

  return (
    <Card
      sx={{
        width: theme.spacing(40),
        borderRadius: theme.spacing(4),
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        ...sx,
      }}
    >
      <CardContent
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: theme.spacing(3),
          padding: theme.spacing(3, 4),
          flexGrow: 1,
          justifyContent: 'space-between',
        }}
      >
        <Iconify icon={icon} sx={{ width: theme.spacing(3), height: theme.spacing(3) }} />
        <Stack direction={'column'} gap={3} justifyContent={'space-between'} flex={1}>
          <Typography
            sx={{
              ...theme.typography.titleH3,
              color: theme.newPalette.neutrals[20],
            }}
          >
            {title}
          </Typography>

          <Typography
            sx={{
              ...theme.typography.bodyM,
              color: theme.newPalette.neutrals[20],
            }}
          >
            {description}
          </Typography>
        </Stack>
        <CardActions
          sx={{
            padding: 0,
            justifyContent: 'flex-end',
          }}
        >
          <OutlinedButton
            size="small"
            endIcon={'ph:arrow-right-bold'}
            onClick={() => {
              handleClick?.(index as number);
            }}
          >
            {pillText}
          </OutlinedButton>
        </CardActions>
      </CardContent>
    </Card>
  );
};

export default CategoryCard;
