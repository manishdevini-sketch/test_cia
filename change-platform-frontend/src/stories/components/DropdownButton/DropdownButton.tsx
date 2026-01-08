// react
import { MouseEvent, ReactNode, useRef } from 'react';

// mui
import {
  Box,
  IconButton,
  Typography,
  styled,
  SxProps,
  Stack,
  BoxProps,
  Theme,
  useTheme,
} from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

// static data
import { orgFilterSelector } from 'src/_cmp_static';

// constants
import { OrgFilterTabs } from 'src/constants/organizationFilters';

export interface DropdownButtonProps {
  title: string;
  isOpen: boolean;
  icon?: ReactNode;
  trailingIcon?: ReactNode;
  showArrow?: boolean;
  onClick?: (e: MouseEvent<HTMLButtonElement>) => void;
  disabled?: boolean;
  dropDownElement?: ReactNode;
  withHorizontalDivider?: boolean;
  sx?: SxProps<Theme>;
  buttonSx?: SxProps;
  buttonTextSx?: SxProps;
  isCurveyTransition?: boolean;
  // TO DO
  // eslint-disable-next-line react/no-unused-prop-types
  isCurveyTransitionMiddle?: boolean;
  curveyTransitionBackgroundColor?: string;
  titleAddon?: string;
  customWidth?: string;
}

interface ButtonBoxProps extends BoxProps {
  isOpen?: boolean;
}

const ButtonBox = styled(Box, {
  shouldForwardProp: (prop) => prop !== 'isOpen',
})<ButtonBoxProps>(({ isOpen, theme }) => ({
  position: 'relative',
  backgroundColor: theme.newPalette.surface[95],
  borderRadius: isOpen ? '8px 8px 0px 0px' : '8px',
}));

const HorizontalDivider = styled(Box)(({ theme }) => ({
  width: '90%',
  borderBottom: `1px solid ${theme.palette.grey[375]}`,
  margin: '0px auto',
}));

function DropdownButton({
  title,
  isOpen,
  onClick,
  icon,
  trailingIcon,
  showArrow = true,
  disabled = false,
  dropDownElement,
  withHorizontalDivider = true,
  sx,
  buttonSx,
  buttonTextSx,
  isCurveyTransition = false,
  curveyTransitionBackgroundColor,
  titleAddon = '',
  customWidth,
}: DropdownButtonProps) {
  const theme = useTheme();
  const buttonRef = useRef<HTMLButtonElement>(null);

  let ariaLabel = '';
  switch (title) {
    case OrgFilterTabs.Stakeholder:
      ariaLabel = orgFilterSelector.stakeholdersTab;
      break;
    case OrgFilterTabs.Location:
      ariaLabel = orgFilterSelector.locationTab;
      break;
    case OrgFilterTabs.BusinessProcess:
      ariaLabel = orgFilterSelector.businessTab;
      break;
    default:
      ariaLabel = '';
  }

  return (
    <ButtonBox
      key={title}
      alignContent="center"
      sx={{ ...sx }}
      isOpen={isOpen}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && isOpen) {
          if (onClick) {
            buttonRef.current?.click();
          }
        }
      }}
    >
      {isCurveyTransition && isOpen && (
        <Box
          sx={{
            background: curveyTransitionBackgroundColor || theme.newPalette.grape[40],
            height: 10,
            width: 10,
            position: 'absolute',
            bottom: 0,
            left: -8,
            overflow: 'hidden',
            '::after': {
              position: 'absolute',
              content: "''",
              display: 'block',
              height: '200%',
              width: '200%',
              left: '-120%',
              bottom: '0',
              background: 'white',
              borderRadius: '100%',
            },
          }}
        />
      )}
      <IconButton
        ref={buttonRef}
        sx={{
          width: customWidth ?? '210px',
          height: '60px',
          justifyContent: 'space-between',
          '&:focus-visible': theme.accessibility.focusVisible(),
          backgroundColor: theme.newPalette.surface[95],
          ...buttonSx,
          '&:hover': { backgroundColor: 'transparent' },
        }}
        disabled={disabled}
        onClick={onClick}
        aria-label={ariaLabel}
      >
        <Stack direction="row" justifyContent="left" alignItems="center">
          {title === 'Manage column' ? (
            <Iconify
              sx={{
                mx: '5px',
                my: '17px',
                ...buttonTextSx,
              }}
              alignContent="center"
              display="flex"
              icon={'material-symbols:view-week-outline'}
            />
          ) : (
            <Box
              sx={{
                mx: '5px',
                my: '17px',
                ...buttonTextSx,
              }}
              alignContent="center"
              display="flex"
            >
              {icon}
            </Box>
          )}
          <Typography
            key={title}
            variant="filterButtonText"
            sx={{
              fontFamily: 'Graphik',
              color: theme.newPalette.cmp.grey,
              ...buttonTextSx,
            }}
          >
            {title}
            {titleAddon}
          </Typography>
        </Stack>
        {trailingIcon ??
          (showArrow && (
            <Iconify
              icon={'ic:round-expand-more'}
              sx={{
                color: theme.newPalette.cmp.grey,
                transform: isOpen ? 'rotate(180deg)' : '',
                ...buttonTextSx,
              }}
            />
          ))}
      </IconButton>

      {isOpen && (
        <Box>
          {withHorizontalDivider && <HorizontalDivider />}
          {dropDownElement}
        </Box>
      )}
    </ButtonBox>
  );
}

export default DropdownButton;
