'use client';

// react
import React from 'react';

// @mui
import {
  Tooltip,
  Typography,
  IconButton,
  Stack,
  useTheme,
  SxProps,
  TooltipProps,
  tooltipClasses,
  styled,
  alpha,
} from '@mui/material';

// icons
import CloseIcon from '@mui/icons-material/Close';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';

const CustomTooltip = styled(({ className, ...props }: TooltipProps) => (
  <Tooltip {...props} classes={{ popper: className }} />
))(({ theme }) => ({
  [`& .${tooltipClasses.arrow}`]: {
    color: theme.newPalette.common.white,
  },
  [`& .${tooltipClasses.tooltip}`]: {
    padding: '0',

    minWidth: theme.spacing(134.3),
    backgroundColor: theme.newPalette.common.white,
    boxShadow: `0px 4px 24px 4px ${alpha(theme.newPalette.common.black, 0.12)}`,
    ...theme.newTypography.label.medium.s,
  },
}));

export interface IChangeImpactSummaryTooltipProps {
  open: boolean;
  setOpen?: (open: boolean) => void;
  isFullScreen?: boolean;
  setFullScreen?: (isFullScreen: boolean) => void;
  children?: React.ReactNode;
  changeImpactList?: React.ReactNode;
  employeeDetails?: React.ReactNode;
  suggestedAction?: React.ReactNode;
  totalChangeImpact: number;
  sx?: SxProps;
  category?: string;
  subCategory?: string;
  tooltipSx?: SxProps;
}

const ChangeImpactSummaryTooltip = ({
  open = false,
  setOpen,
  isFullScreen = false,
  setFullScreen,
  children,
  changeImpactList,
  employeeDetails,
  suggestedAction,
  totalChangeImpact,
  subCategory,
  sx,
  category,
  tooltipSx,
}: IChangeImpactSummaryTooltipProps) => {
  const theme = useTheme();
  const handleCloseClick = () => {
    if (setOpen) {
      setOpen(false);
    }
    if (setFullScreen) {
      setFullScreen(false);
    }
  };

  const handleOpenFullClick = () => {
    if (setFullScreen) {
      setFullScreen(!isFullScreen);
    }
  };
  // eslint-disable-next-line @typescript-eslint/no-shadow
  const getTitle = (subCategory: string) => {
    switch (subCategory) {
      case 'cultureandbehavior':
        return 'Culture and behavior';
      case 'leadership':
        return 'Leadership';
      case 'employeeexperience':
        return 'Employee experience';
      case 'inclusionanddiversity':
        return 'Inclusion and diversity';
      case 'learningandskilling':
        return 'Learning and skilling';
      case 'governance':
        return 'Governance';
      case 'operatingmodel':
        return 'Operating model';
      case 'organizationaldesign':
        return 'Organizational design';
      case 'processandprocedures':
        return 'Process and procedures';
      case 'rolesandresponsibilities':
        return 'Roles and responsibilities';
      case 'sustainability':
        return 'Sustainability';
      case 'waysofworking':
        return 'Ways of working';
      case 'dataandanalytics':
        return 'Data and analytics';
      case 'insightsandreporting':
        return 'Insights and reporting';
      case 'security':
        return 'Security';
      case 'systemsandplatforms':
        return 'Systems and platforms';
      case 'toolsandtemplates':
        return 'Tools and templates';
      case 'people':
        return 'People';
      case 'process':
        return 'Process';
      case 'technology':
        return 'Technology';
      default:
        return '';
    }
  };

  return (
    <CustomTooltip
      open={open}
      arrow
      placement={
        category === 'people' ? 'bottom-start' : category === 'process' ? 'bottom' : 'bottom-end'
      }
      title={
        <Stack
          display="flex"
          direction="row"
          sx={{
            alignItems: 'flex-start',
            width: isFullScreen ? '1350px' : '100%',
            borderRadius: theme.spacing(2),
            backgroundColor: theme.newPalette.common.white,
            ...tooltipSx,
          }}
        >
          <Stack direction="column" gap={1}>
            <Stack
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                alignSelf: 'stretch',
                padding: theme.spacing(3, 3, 0, 2),
              }}
            >
              <Typography
                sx={{
                  color: theme.newPalette.texts[20],
                  ...theme.newTypography.label.medium.xl,
                  fontFamily: theme.newTypography.fontFamilySecondary,
                }}
              >
                {totalChangeImpact <= 1
                  ? `Impact: ${totalChangeImpact}`
                  : `Impacts: ${totalChangeImpact}`}
              </Typography>
            </Stack>
            <Stack>{changeImpactList}</Stack>
          </Stack>
          <Stack direction="column" gap={1}>
            <Stack
              direction="row"
              justifyContent="space-between"
              alignItems="flex-start"
              alignSelf="stretch"
              sx={{ padding: theme.spacing(2.5, 3, 0, 3) }}
            >
              <Typography
                sx={{
                  color: theme.newPalette.texts[20],
                  ...theme.newTypography.label.medium.xl,
                  fontFamily: theme.newTypography.fontFamilySecondary,
                  marginLeft: '5px',
                  flexGrow: 1,
                }}
              >
                {`${getTitle(subCategory || '')}`}
              </Typography>
              <IconButton
                onClick={handleOpenFullClick}
                aria-label="open-full"
                sx={{
                  color: theme.newPalette.neutrals[20],
                }}
              >
                {isFullScreen ? <CloseFullscreenIcon /> : <OpenInFullIcon />}
              </IconButton>
              <IconButton
                onClick={handleCloseClick}
                aria-label="close"
                sx={{
                  color: theme.newPalette.neutrals[20],
                }}
              >
                <CloseIcon />
              </IconButton>
            </Stack>
            <Stack direction="row" sx={{ padding: theme.spacing(0, 3, 0, 2) }}>
              <Stack sx={{ '.MuiStack-root': { width: '100%', padding: 0 } }}>
                {employeeDetails}
              </Stack>
              <Stack>{suggestedAction}</Stack>
            </Stack>
          </Stack>
        </Stack>
      }
      sx={{
        ...sx,
        width: '100%',
        height: isFullScreen ? '80%' : '100%',
        maxWidth: isFullScreen ? 1444 : 1250,
        maxHeight: isFullScreen ? 805 : 468,
      }}
    >
      <div
        style={
          isFullScreen
            ? category === 'people'
              ? { marginLeft: '15%' }
              : category === 'process'
                ? { marginLeft: '5%' }
                : category === 'technology'
                  ? { marginRight: '5%' }
                  : {}
            : category === 'people'
              ? { marginLeft: '-175px', marginTop: '-25px' }
              : category === 'process'
                ? { marginLeft: '176px', marginTop: '-25px' }
                : { marginLeft: '700px', marginTop: '-25px' }
        }
      >
        {children}
      </div>
    </CustomTooltip>
  );
};

export default ChangeImpactSummaryTooltip;
