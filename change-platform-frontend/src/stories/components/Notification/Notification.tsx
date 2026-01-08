'use client';

// react
import { useState } from 'react';

// mui
import { Stack, Button, SxProps, Typography, styled, useTheme } from '@mui/material';

// components
import { Iconify } from 'src/stories/components/Iconify';

// layouts
import { SCREEN_WIDTHS } from 'src/layouts/global';

export enum NotificationAlert {
  SUCCESS = 'success',
  INFO = 'info',
  ALERT = 'alert',
  WARNING = 'warning',
  INFO2 = 'info2',
}

export enum SIZES {
  LARGE = 'large',
  MEDIUM = 'medium',
  SMALL = 'small',
  XSMALL = 'xsmall',
}

interface INotification {
  id?: number | string;
  title: string;
  description?: string;
  state: NotificationAlert;
  onClose?: () => void;
  show?: boolean;
  size?: SIZES;
  onButtonClick?: () => void;
  buttonText?: string;
  hasButton?: boolean;
  hasCloseIcon?: boolean;
  sx?: SxProps;
  buttonDisabled?: boolean;
  customScreenWidth?: string;
  propSx?: SxProps;
  isErrorAdminModal?: boolean;
}

export const Notification = ({
  id,
  title,
  description,
  state,
  size = SIZES.MEDIUM,
  onButtonClick,
  buttonText,
  hasButton,
  hasCloseIcon,
  onClose,
  show = true,
  buttonDisabled = false,
  customScreenWidth,
  sx,
  propSx,
  isErrorAdminModal,
}: INotification) => {
  const theme = useTheme();

  const [isOpen, setIsOpen] = useState<boolean>(show);

  const onIconClick = () => {
    onClose?.();
    setIsOpen(false);
  };

  let notificationColor;
  let backgroundColor;
  let wrapperSize;
  let textColor;
  let iconStyles;
  let textStyles;
  let columnGap;
  let buttonHoverColor;

  switch (state) {
    case NotificationAlert.SUCCESS:
      notificationColor = theme.newPalette.cmp.green[200];
      backgroundColor = theme.newPalette.cmp.green[100];
      textColor = theme.newPalette.success[40];
      buttonHoverColor = theme.newPalette.success[30];
      break;
    case NotificationAlert.WARNING:
      notificationColor = theme.newPalette.cmp.brown;
      backgroundColor = theme.newPalette.cmp.lightYellow;
      textColor = theme.newPalette.warning.yellow[40];
      // TODO: Replace once the color is already in newPalette
      buttonHoverColor = theme.palette.cmp.brown;
      break;
    case NotificationAlert.ALERT:
      notificationColor = isErrorAdminModal
        ? theme.newPalette.alert[100]
        : theme.newPalette.alert[30];
      backgroundColor = isErrorAdminModal ? theme.newPalette.alert[80] : theme.newPalette.alert[90];
      textColor = theme.newPalette.alert[40];
      buttonHoverColor = theme.newPalette.alert[100];
      break;
    case NotificationAlert.INFO:
      notificationColor = theme.newPalette.cmp.pillBlue;
      backgroundColor = theme.newPalette.cmp.lightBlue[200];
      textColor = theme.newPalette.blue[40];
      buttonHoverColor = theme.newPalette.blue[30];
      break;
    case NotificationAlert.INFO2:
      notificationColor = theme.newPalette.neutrals[20];
      backgroundColor = theme.newPalette.surface[96];
      textColor = theme.newPalette.neutrals[20];
      buttonHoverColor = theme.newPalette.neutrals[30];
      break;
  }

  switch (size) {
    case SIZES.LARGE:
      wrapperSize = {
        padding: isErrorAdminModal
          ? theme.spacing(1, 1.5, 1, 3.5)
          : theme.spacing(1.5, 1.5, 1.5, 3.5),
        minWidth: '1920px',
        width: '100%',
        borderRadius: 0,
        backgroundColor,
        color: notificationColor,
      };
      iconStyles = {
        width: '32px',
        height: '32px',
        color: notificationColor,
      };
      textStyles = { ...theme.newTypography.label.medium.m };
      columnGap = 2;
      break;
    case SIZES.MEDIUM:
      wrapperSize = {
        padding: isErrorAdminModal
          ? theme.spacing(1, 1.5, 1, 3.5)
          : theme.spacing(1.5, 1.5, 1.5, 3.5),
        minWidth: 'auto',
        width: '100%',
        borderRadius: theme.spacing(1),
        backgroundColor,
        color: notificationColor,
      };
      iconStyles = {
        width: '32px',
        height: '32px',
        color: notificationColor,
      };
      textStyles = { ...theme.newTypography.label.medium.m };
      columnGap = 2;
      break;
    case SIZES.SMALL:
      wrapperSize = {
        padding: theme.spacing(1, 2),
        minWidth: 'auto',
        width: '820px',
        borderRadius: theme.spacing(0.5),
        backgroundColor,
        color: notificationColor,
      };
      iconStyles = {
        width: '20px',
        height: '20px',
        color: notificationColor,
      };
      textStyles = { ...theme.newTypography.label.medium.s };
      columnGap = 1;
      break;
    case SIZES.XSMALL:
      wrapperSize = {
        backgroundColor: 'transparent',
        color: textColor,
      };
      iconStyles = {
        width: '20px',
        height: '20px',
        color: textColor,
      };
      textStyles = { ...theme.newTypography.label.medium.s };
      columnGap = 1;
      break;
  }

  const Wrapper = styled(Stack)({
    justifyContent: 'space-between',
    alignItems: 'center',
    maxWidth: '100%',
    ...wrapperSize,
  });

  const StyledIconify = styled(Iconify)({
    ...iconStyles,
  });

  const StyledTypography = styled(Typography)({
    ...textStyles,
  });

  const StyledButton = styled(Button)({
    padding: theme.spacing(0.75, 2.5),
    borderRadius: theme.spacing(12.5),
    borderColor: iconStyles?.color,
    color: iconStyles?.color,
    textTransform: 'none',
    '&:hover, &:active': {
      backgroundColor: buttonHoverColor,
      borderColor: 'transparent',
      color: theme.newPalette.common.white,
    },
    '&:disabled': {
      backgroundColor: theme.newPalette.neutrals[90],
      color: theme.newPalette.texts[60],
    },
    '&:focus-visible': {
      outline: `2px solid ${theme.newPalette.blue[50]}`,
      outlineOffset: '8px',
      border: `1px solid ${theme.newPalette.neutrals[40]}`,
      borderRadius: '100px',
      backgroundColor: theme.newPalette.common.white,
      color: theme.newPalette.texts[20],
    },
    ...theme.typography.headlineLabelMediumMedium,
  });

  const CloseIcon = styled(Iconify)({
    padding: theme.spacing(2),
    width: '48px',
    height: '48px',
    cursor: 'pointer',
    color: iconStyles?.color,
  });

  const isSmallOrExtraSmall = size === SIZES.SMALL || size === SIZES.XSMALL;

  const breakpointStyle = {
    mx: 'auto',
    [theme.breakpoints.up('lg')]: {
      width: SCREEN_WIDTHS.XL,
    },
    [theme.breakpoints.down('lg')]: {
      width: customScreenWidth ?? SCREEN_WIDTHS.MD,
    },
  };

  let render;
  switch (state) {
    case NotificationAlert.SUCCESS:
      render = (
        <Wrapper direction="row" sx={{ ...sx }} key={id}>
          <Stack
            sx={{ ...breakpointStyle, ...propSx }}
            direction="row"
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              columnGap={columnGap}
              justifyContent="center"
              alignItems="center"
            >
              <StyledIconify icon={'ic:outline-check-circle'} />
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="flex-start"
                rowGap={0.5}
                sx={{ width: hasButton ? { xl: 1000, lg: 800, md: 600 } : '100%' }}
              >
                <StyledTypography>{title}</StyledTypography>
                {description && !isSmallOrExtraSmall && (
                  <Typography sx={{ ...theme.newTypography.label.regular.s }}>
                    {description}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <Stack direction="row" justifyContent="center" alignItems="center" columnGap={1.5}>
              {hasButton && !isSmallOrExtraSmall && (
                <StyledButton
                  variant="outlined"
                  size="small"
                  onClick={onButtonClick}
                  disabled={buttonDisabled}
                >
                  {buttonText}
                </StyledButton>
              )}
              {hasCloseIcon && <CloseIcon icon={'ic:outline-close'} onClick={onIconClick} />}
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case NotificationAlert.WARNING:
      render = (
        <Wrapper direction="row" sx={{ ...sx }}>
          <Stack
            sx={{ ...breakpointStyle, ...propSx }}
            direction="row"
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              columnGap={columnGap}
              justifyContent="center"
              alignItems="center"
            >
              <StyledIconify icon={'mdi:alert-outline'} />
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="flex-start"
                rowGap={0.5}
                sx={{ width: hasButton ? { xl: 1000, lg: 800, md: 600 } : '100%' }}
              >
                <StyledTypography>{title}</StyledTypography>
                {description && !isSmallOrExtraSmall && (
                  <Typography sx={{ ...theme.newTypography.label.regular.s }}>
                    {description}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <Stack direction="row" justifyContent="center" alignItems="center" columnGap={1.5}>
              {hasButton && !isSmallOrExtraSmall && (
                <StyledButton
                  variant="outlined"
                  size="small"
                  onClick={onButtonClick}
                  disabled={buttonDisabled}
                >
                  {buttonText}
                </StyledButton>
              )}
              {hasCloseIcon && <CloseIcon icon={'ic:outline-close'} onClick={onIconClick} />}
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case NotificationAlert.ALERT:
      render = (
        <Wrapper direction="row" sx={{ ...sx }}>
          <Stack
            sx={{ ...breakpointStyle, ...propSx }}
            direction="row"
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              columnGap={columnGap}
              justifyContent="center"
              alignItems="center"
            >
              <StyledIconify icon={'mdi:alert-circle-outline'} />
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="flex-start"
                rowGap={0.5}
                sx={{ width: hasButton ? { xl: 1000, lg: 800, md: 600 } : '100%' }}
              >
                <StyledTypography>{title}</StyledTypography>
                {description && !isSmallOrExtraSmall && (
                  <Typography sx={{ ...theme.newTypography.label.regular.s }}>
                    {description}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <Stack direction="row" justifyContent="center" alignItems="center" columnGap={1.5}>
              {hasButton && !isSmallOrExtraSmall && (
                <StyledButton
                  variant="outlined"
                  size="small"
                  onClick={onButtonClick}
                  disabled={buttonDisabled}
                >
                  {buttonText}
                </StyledButton>
              )}
              {hasCloseIcon && <CloseIcon icon={'ic:outline-close'} onClick={onIconClick} />}
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case NotificationAlert.INFO:
      render = (
        <Wrapper direction="row" sx={{ ...sx }}>
          <Stack
            sx={{ ...breakpointStyle, ...propSx }}
            direction="row"
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              columnGap={columnGap}
              justifyContent="center"
              alignItems="center"
            >
              <StyledIconify icon={'ic:outline-info'} />
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="flex-start"
                rowGap={0.5}
                sx={{ width: hasButton ? { xl: 1000, lg: 800, md: 600 } : '100%' }}
              >
                <StyledTypography>{title}</StyledTypography>
                {description && !isSmallOrExtraSmall && (
                  <Typography sx={{ ...theme.newTypography.label.regular.s }}>
                    {description}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <Stack direction="row" justifyContent="center" alignItems="center" columnGap={1.5}>
              {hasButton && !isSmallOrExtraSmall && (
                <StyledButton
                  variant="outlined"
                  size="small"
                  onClick={onButtonClick}
                  disabled={buttonDisabled}
                >
                  {buttonText}
                </StyledButton>
              )}
              {hasCloseIcon && <CloseIcon icon={'ic:outline-close'} onClick={onIconClick} />}
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
    case NotificationAlert.INFO2:
      render = (
        <Wrapper direction="row" sx={{ ...sx }}>
          <Stack
            sx={{ ...breakpointStyle, ...propSx }}
            direction="row"
            justifyContent="space-between"
          >
            <Stack
              direction="row"
              columnGap={columnGap}
              justifyContent="center"
              alignItems="center"
            >
              <StyledIconify icon={'ic:outline-check-circle'} />
              <Stack
                direction="column"
                justifyContent="center"
                alignItems="flex-start"
                rowGap={0.5}
                sx={{ width: hasButton ? { xl: 1000, lg: 800, md: 600 } : '100%' }}
              >
                <StyledTypography>{title}</StyledTypography>
                {description && !isSmallOrExtraSmall && (
                  <Typography sx={{ ...theme.newTypography.label.regular.s }}>
                    {description}
                  </Typography>
                )}
              </Stack>
            </Stack>
            <Stack direction="row" justifyContent="center" alignItems="center" columnGap={1.5}>
              {hasButton && !isSmallOrExtraSmall && (
                <StyledButton
                  variant="outlined"
                  size="small"
                  onClick={onButtonClick}
                  disabled={buttonDisabled}
                >
                  {buttonText}
                </StyledButton>
              )}
              {hasCloseIcon && <CloseIcon icon={'ic:outline-close'} onClick={onIconClick} />}
            </Stack>
          </Stack>
        </Wrapper>
      );
      break;
  }

  return isOpen || show ? render : null;
};

export default Notification;
