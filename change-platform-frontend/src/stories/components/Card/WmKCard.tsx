'use client';

// @mui
import { Paper, SxProps, Typography, useTheme } from '@mui/material';

// types
import { InsightsCardData } from 'src/@types/project';

// paths
import { PATH_PAGE } from 'src/routes/paths';

// components
import { Iconify } from 'src/stories/components/Iconify';
import { OutlinedButton } from 'src/stories/components/Button';

function getColorForIcon(icon) {
  if (icon === 'mdi:calendar-check-outline') {
    return (theme) => theme.newPalette.blue[30];
  }
  if (icon === 'material-symbols:error-outline') {
    return (theme) => theme.newPalette.warning.orange[50];
  }
  if (icon === 'material-symbols:check-circle-outline') {
    return (theme) => theme.newPalette.success[50];
  }
  if (icon === 'ic:outline-groups-3') {
    return (theme) => theme.newPalette.blue[60];
  }
  if (icon === 'ic:round-insights') {
    return (theme) => theme.newPalette.blue[60];
  }
  return (theme) => theme.newPalette.blue[30];
}

export default function WmKCard({
  cardData,
  sx,
  link,
  handleRedirect,
  buttonOnClick,
  openNewTab,
}: {
  cardData: InsightsCardData;
  sx?: SxProps;
  link?: string;
  openNewTab?: boolean;
  actionButtonIcon?: string;
  handleRedirect?: (id: string) => void;
  buttonOnClick?: () => void;
}) {
  const { id, title, description, actionButtonTitle, icon, centerList, actionButtonIcon } =
    cardData;
  const theme = useTheme();
  const iconColor = getColorForIcon(icon);

  return (
    <Paper
      sx={{
        flexGrow: 1,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        p: 4,
        borderRadius: theme.newPalette.borderRadius.cardBorderRadius,
        backgroundColor: theme.newPalette.surface[96],
        ...sx,
      }}
      onMouseEnter={handleRedirect ? () => handleRedirect(id) : undefined}
    >
      <Iconify
        icon={icon as string}
        sx={{ color: iconColor, fontSize: '36px', transformOrigin: 'center' }}
      />

      <Typography
        component="h4"
        sx={{
          mt: 2.5,
          ...theme.newTypography.body.regular.l,
          color: theme.newPalette.neutrals[30],
        }}
      >
        {title}
      </Typography>

      <Typography
        component="h5"
        sx={{ mt: 2, color: theme.newPalette.neutrals[30], ...theme.newTypography.title.h4 }}
      >
        {description}
      </Typography>

      {centerList?.map((item) => (
        <Typography
          key={`WmKCard-${item}`}
          component="h5"
          sx={{
            mt: 2.5,
            justifySelf: 'center',
            alignSelf: 'center',
            ...theme.newTypography.title.h4,
          }}
        >
          {item}
        </Typography>
      ))}

      <br />
      <div style={{ position: 'relative', marginTop: '60px', marginRight: '10px' }}>
        <OutlinedButton
          size={'small'}
          sx={{ position: 'absolute', bottom: 0, right: 0 }}
          link={openNewTab ? '' : link ?? PATH_PAGE.cmpMyPrograms}
          endIcon={actionButtonIcon}
          onClick={buttonOnClick}
        >
          {actionButtonTitle ?? ''}
        </OutlinedButton>
      </div>
    </Paper>
  );
}
