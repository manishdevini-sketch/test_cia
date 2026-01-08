/* eslint-disable react/no-unused-prop-types */
// mui
import { useTheme } from '@mui/material';

interface Props {
  size?: number;
  viewBox?: string;
  onlyBorderColor?: string;
}

interface DropDownProps {
  size?: number;
  viewBox?: string;
  color?: string;
}

function CheckboxCheckedIcon({ size = 16, viewBox = '0 0 16 16' }: Props) {
  const theme = useTheme();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <path
        d="M16 0H2C0.9 0 0 0.9 0 2V16C0 17.1 0.9 18 2 18H16C17.1 18 18 17.1 18 16V2C18 0.9 17.1 0 16 0ZM16 16H2V2H16V16Z"
        fill={'transparent'}
      />
      <path
        d="M3.91 7.6L6.49 10.17L13.08 3.58L14.49 5L6.49 13L2.49 9.01L3.91 7.6Z"
        fill={theme.newPalette.common.white}
      />
    </svg>
  );
}

function CheckboxCheckedIconDropDown({ size = 16, viewBox = '0 0 16 16' }: DropDownProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <rect
        x="0.5"
        y="0.5"
        width={size - 1}
        height={size - 1}
        rx="1.5"
        fill="none"
        stroke={'transparent'}
      />
      <rect
        x="4.93555"
        y="7.35742"
        width="4.40826"
        height="1.32248"
        transform="rotate(45 4.93555 7.35742)"
      />
      <rect
        x="12.4609"
        y="5.93555"
        width="6.61239"
        height="1.32248"
        transform="rotate(135 12.4609 5.93555)"
      />
    </svg>
  );
}

function CheckboxCheckedIconDropDownDisabled({ size = 16, viewBox = '0 0 16 16' }: DropDownProps) {
  const theme = useTheme();

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <rect
        x="0.5"
        y="0.5"
        width={size - 1}
        height={size - 1}
        rx="1.5"
        fill={theme.palette.grey[1250]}
        stroke={theme.palette.grey[875]}
      />
      <rect
        x="4.93555"
        y="7.35742"
        width="4.40826"
        height="1.32248"
        transform="rotate(45 4.93555 7.35742)"
        fill={theme.palette.icon.darkVioletOpacity}
      />
      <rect
        x="12.4609"
        y="5.93555"
        width="6.61239"
        height="1.32248"
        transform="rotate(135 12.4609 5.93555)"
        fill={theme.palette.icon.darkVioletOpacity}
      />
    </svg>
  );
}

export default CheckboxCheckedIcon;
export { CheckboxCheckedIconDropDown, CheckboxCheckedIconDropDownDisabled };
