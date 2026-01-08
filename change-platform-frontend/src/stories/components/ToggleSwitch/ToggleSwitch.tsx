'use client';

// React
import React, { useState, ChangeEvent, useRef, useEffect } from 'react';

// @mui
import {
  Typography,
  styled,
  useTheme,
  Box,
  FormControlLabel,
  Switch,
  SwitchProps,
} from '@mui/material';

// icons
import { Iconify } from 'src/stories/components/Iconify';

export type ToggleSwitchProps = SwitchProps & {
  label?: string;
  variant?: ToggleSwitchVariant;
  isDisabled?: boolean;
  isChecked?: boolean;
  title?: string;
  isReadonly?: boolean;
  isError?: boolean;
  onChange?: () => void;
};

export enum ToggleSwitchVariant {
  SMALL = 'small',
  MEDIUM = 'medium',
  LARGE = 'large',
}

const ToggleSwitch = ({
  label,
  variant = ToggleSwitchVariant.MEDIUM,
  isChecked = false,
  title,
  isDisabled,
  isReadonly,
  isError,
  onChange,
  ...props
}: ToggleSwitchProps) => {
  const theme = useTheme();
  const [checked, setChecked] = useState<boolean>(isChecked);
  const [isKeyboardFocused, setIsKeyboardFocused] = useState(false);
  const switchRef = useRef<HTMLButtonElement>(null);
  const boxRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Tab') {
        setIsKeyboardFocused(true);
      }
    };

    const handleMouseDown = () => {
      setIsKeyboardFocused(false);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('mousedown', handleMouseDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('mousedown', handleMouseDown);
    };
  }, []);

  const handleFocus = () => {
    if (switchRef.current) {
      switchRef.current.focus();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    if (isReadonly) {
      return;
    }
    setChecked(event.target.checked);
    if (onChange) {
      onChange();
    }
  };

  const CustomSwitch = styled(Switch)(() => {
    const variantStyles = {
      [ToggleSwitchVariant.SMALL]: {
        width: 32,
        height: 16,
        thumbVariant: 10,
        thumbMargin: 2,
        translateX: 16,
      },
      [ToggleSwitchVariant.MEDIUM]: {
        width: 48,
        height: 24,
        thumbVariant: 18,
        thumbMargin: 2,
        translateX: 24,
      },
      [ToggleSwitchVariant.LARGE]: {
        width: 68,
        height: 40,
        thumbVariant: 32,
        thumbMargin: 3,
        translateX: 28,
      },
    };

    const { width, height, thumbVariant, thumbMargin, translateX } = variantStyles[variant];

    return {
      width,
      height,
      padding: 0,
      overflow: 'visible',
      display: 'flex',
      alignItems: 'center',
      pointerEvents: isReadonly ? 'none' : 'auto',
      '& .MuiSwitch-switchBase': {
        padding: 0,
        margin: 1,
        transitionDuration: '100ms',
        '&:hover': {
          backgroundColor: 'transparent',
        },
        '&.Mui-checked': {
          transform: `translateX(${translateX}px)`,
          color: isReadonly ? theme.newPalette.primary.main : theme.newPalette.common.white,
          '& + .MuiSwitch-track': {
            backgroundColor: isReadonly
              ? theme.newPalette.common.white
              : isError
                ? theme.newPalette.alert[50]
                : theme.newPalette.primary.main,
            opacity: 1,
            border: 0,
          },
          '& .MuiSwitch-thumb': {
            ...(isReadonly ? { backgroundColor: theme.newPalette.primary.main } : {}),
            ...(isError ? { backgroundColor: theme.newPalette.common.white } : {}),
          },
        },
      },
      '& .MuiSwitch-thumb': {
        boxSizing: 'border-box',
        width: thumbVariant,
        height: thumbVariant,
        margin: thumbMargin,
        position: 'relative',
        backgroundColor: 'none',
        ...(isReadonly
          ? { backgroundColor: theme.newPalette.neutrals[60] }
          : isError
            ? { backgroundColor: theme.newPalette.alert[50] }
            : {}),
      },
      '& .MuiSwitch-track': {
        borderRadius: 99,
        backgroundColor:
          isReadonly || isError ? theme.newPalette.common.white : theme.newPalette.neutrals[60],
        opacity: 1,
        transition: theme.transitions.create(['background-color'], {
          duration: 500,
        }),
        ...(isReadonly ? { boxShadow: `inset 0 0 0 1px ${theme.newPalette.stroke[70]}` } : {}),
        ...(isError ? { boxShadow: `inset 0 0 0 1px ${theme.newPalette.alert[40]}` } : {}),
      },
    };
  });

  const CheckIcon = styled(Iconify)(() => {
    const iconTranslate = {
      [ToggleSwitchVariant.SMALL]: 'translate(+65%, -50%)',
      [ToggleSwitchVariant.MEDIUM]: 'translate(+40%, -50%)',
      [ToggleSwitchVariant.LARGE]: 'translate(+25%, -50%)',
    };
    return {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: iconTranslate[variant],
      display: checked ? 'block' : 'none',
      color: isReadonly
        ? theme.newPalette.common.white
        : isDisabled
          ? theme.newPalette.stroke[90]
          : isError
            ? theme.newPalette.alert[50]
            : theme.newPalette.primary.main,
    };
  });

  const iconVariant = () => {
    switch (variant) {
      case ToggleSwitchVariant.SMALL:
        return 7;
      case ToggleSwitchVariant.MEDIUM:
        return 14;
      case ToggleSwitchVariant.LARGE:
        return 20;
      default:
        return 14;
    }
  };

  return (
    <Box>
      {title && (
        <Typography
          sx={{
            marginBottom: theme.spacing(1),
            color: theme.newPalette.texts[35],
            ...theme.newTypography.label.medium.s,
            display: 'block',
            marginLeft: 0,
          }}
        >
          {title}
        </Typography>
      )}
      <FormControlLabel
        control={
          <Box
            position="relative"
            sx={{
              marginRight: theme.spacing(1),
              display: 'flex',
              alignItems: 'center',
              '&.keyboardFocused:focus': {
                outline: `3px solid ${theme.palette.action.focus}`,
                outlineOffset: '2px',
                borderRadius: '99px',
              },
              '&:hover': {
                ...(isDisabled || isReadonly
                  ? {}
                  : {
                      boxShadow: `0 0 0 4px ${theme.newPalette.surface[92]}`,
                      borderRadius: '99px',
                    }),
              },
            }}
            className={isKeyboardFocused ? 'keyboardFocused' : ''}
            tabIndex={0}
            onFocus={handleFocus}
            ref={boxRef}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                if (switchRef.current) {
                  switchRef.current.click();
                  boxRef.current?.focus();
                }
              }
            }}
          >
            <CustomSwitch
              checked={checked}
              onChange={handleChange}
              tabIndex={-1}
              ref={switchRef}
              disabled={isDisabled}
              {...props}
            />
            <CheckIcon
              icon={variant === ToggleSwitchVariant.SMALL ? 'mdi:check-bold' : 'mdi:check'}
              width={iconVariant()}
              height={iconVariant()}
            />
          </Box>
        }
        label={
          label ? (
            <Typography
              sx={{
                color: isDisabled
                  ? theme.newPalette.texts[60]
                  : isError
                    ? theme.newPalette.alert[40]
                    : theme.newPalette.texts[20],
                ...(variant === ToggleSwitchVariant.SMALL
                  ? theme.newTypography.label.regular.s
                  : theme.newTypography.label.regular.m),
              }}
            >
              {label}
            </Typography>
          ) : null
        }
        labelPlacement="end"
        sx={{
          marginLeft: 0,
          marginRight: 0,
          display: 'flex',
          alignItems: 'center',
          cursor: isDisabled || isReadonly ? 'default' : 'pointer',
        }}
      />
    </Box>
  );
};

export default ToggleSwitch;
