'use client';

// mui
import { Stack, Typography, Box, useTheme } from '@mui/material';

// hooks
import useContactSupport from 'src/hooks/useContactSupport';

// assets
import { WarningIllustration, NoDataIllustration } from 'src/assets';

// components
import { Iconify } from '@/stories/components/Iconify';
import { Tooltip } from '@/stories/components/Tooltip';

export interface InsightsNoDataCardProps {
  title: string;
  noDataDescription: string;
  isError?: boolean;
  tooltipDescription: string | React.ReactNode;
  toolTipTitle: string;
}

export function InsightsNoDataCard({
  title,
  noDataDescription,
  isError,
  tooltipDescription,
  toolTipTitle,
}: InsightsNoDataCardProps) {
  const theme = useTheme();

  const titleStyle = {
    ...theme.newTypography.title.h2,
    color: theme.newPalette.texts[20],
    fontFamily: theme.newTypography.fontFamilySecondary,
    fontWeight: theme.newTypography.fontWeightRegular,
    fontSize: '20px',
  };

  const { handleEmailClick } = useContactSupport();
  const handleTabClick = (e) => {
    if (e.key === 'Enter') {
      e.currentTarget.click(e);
    }
  };

  const getMessage = (isErrorFlag) => (
    <Typography sx={{ ...theme.typography.labelM, color: theme.palette.cmp.text35Medium }}>
      {isErrorFlag
        ? `An error occurred. If this error persists, please `
        : `Please make sure all your program and project data has been uploaded. If you need any help, please `}
      <Box
        component={'a'}
        tabIndex={0}
        onClick={handleEmailClick}
        onKeyDown={(e) => handleTabClick(e)}
        sx={{
          textDecoration: 'underline',
          color: 'inherit',
          '&:hover': {
            cursor: 'pointer',
            color: theme.palette.cmp.grape60,
          },
          '&:focus-visible': {
            color: theme.palette.cmp.grape60,
            outlineOffset: theme.spacing(0.25),
            outline: `2px solid ${theme.newPalette.blue[50]}`,
            borderRadius: theme.spacing(0.1),
          },
          '&:active': {
            color: theme.palette.cmp.grape40,
          },
        }}
      >
        contact support
      </Box>
      {'.'}
    </Typography>
  );

  const AltStateIcon = isError ? WarningIllustration : NoDataIllustration;

  return (
    <>
      <Stack
        direction="column"
        justifyContent="left"
        gap={1}
        sx={{ width: '430px', alignSelf: 'stretch' }}
      >
        <Stack
          direction="row"
          justifyContent="space-between"
          alignItems="center"
          sx={{ alignSelf: 'stretch' }}
        >
          <Stack direction="row" alignItems="center" gap={1} sx={{ width: '382px' }}>
            <Typography sx={titleStyle}>{title}</Typography>
            <Tooltip
              title={toolTipTitle}
              description={tooltipDescription}
              placement="top"
              size="medium"
            >
              <Box>
                <Iconify
                  icon={'material-symbols:help-outline'}
                  sx={{
                    color: theme.newPalette.texts[44],
                    marginBottom: theme.spacing(1),
                  }}
                />
              </Box>
            </Tooltip>
          </Stack>
        </Stack>
      </Stack>

      <Stack direction={'row'} sx={{ marginTop: theme.spacing(2.5) }}>
        <AltStateIcon sx={{ marginRight: theme.spacing(2) }} />
        <Typography sx={{ width: '273px' }}>{getMessage(isError)}</Typography>
      </Stack>
    </>
  );
}
