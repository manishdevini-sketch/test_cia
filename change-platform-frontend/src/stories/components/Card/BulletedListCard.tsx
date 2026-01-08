'use client';

import _ from 'lodash';

// mui
import { CardContent, CardHeader, Stack, useTheme, ListItem, Box } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

interface IBulletedListCard {
  title: string;
  subtitle: string;
  icon?: string;
  iconColor?: string;
  actionText?: string;
  listData?: string[];
  cardWidth?: string;
}

function BulletedListCard({
  title,
  subtitle,
  icon,
  iconColor,
  listData,
  actionText,
  cardWidth,
}: IBulletedListCard) {
  const theme = useTheme();

  return (
    <Stack
      direction="column"
      rowGap={2}
      sx={{
        width: cardWidth,
        display: 'flex',
        height: 'fit-content',
        backgroundColor: theme.newPalette.surface[96],
        padding: theme.spacing(4),
        borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
        gap: '18px',
        alignItems: 'flex-start',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '23px',
          alignSelf: 'stretch',
        }}
      >
        {icon && (
          <Iconify
            icon={icon}
            sx={{
              color: theme.newPalette.primary.main,
              width: '40px',
              height: '40px',
              marginBottom: theme.spacing(2),
            }}
          />
        )}

        <CardHeader
          disableTypography
          title={title}
          sx={{
            ...theme.newTypography.title.h3,
            padding: 0,
            color: theme.newPalette.primary.text,
            marginBottom: theme.spacing(2),
          }}
        />
      </Box>

      <Box sx={{ ...theme.newTypography.body.regular.s, color: theme.newPalette.primary.text }}>
        {subtitle}
      </Box>

      <CardContent
        sx={{
          ...theme.newTypography.label.regular.l,
          padding: 0,
          color: theme.newPalette.primary.text,
          gap: '4px',
          alignSelf: 'stretch',
        }}
      >
        {listData && listData.length > 0
          ? listData.map((item) => (
              <ListItem
                key={`${item}`}
                sx={{
                  ...theme.newTypography.body.regular.s,
                  listStyleType: 'disc',
                  display: 'list-item',
                  padding: '2px',
                }}
              >
                {item}
              </ListItem>
            ))
          : null}
      </CardContent>

      <Box
        sx={{
          ...theme.newTypography.label.medium.m,
          color: theme.newPalette.primary.text,
        }}
      >
        {actionText}
      </Box>
    </Stack>
  );
}

export default BulletedListCard;
