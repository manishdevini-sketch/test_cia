/* eslint-disable react/no-unused-prop-types */
// mui
import { useTheme } from '@mui/material';

interface Props {
  size?: number;
  viewBox?: string;
  color?: string;
}

interface DropDownProps {
  size?: number;
  viewBox?: string;
  color?: string;
}

function CheckboxIcon({ size = 16, viewBox = '0 0 16 16' }: Props) {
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
        fill="none"
      />
    </svg>
  );
}

function CheckboxIconSelectAll({ size = 16, viewBox = '0 0 16 16' }: Props) {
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
        d="M19 5V19H5V5H19ZM19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z"
        fill={theme.newPalette.common.white}
      />
    </svg>
  );
}

function CheckboxIconDropDown({ size = 16, viewBox = '0 0 16 16' }: DropDownProps) {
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
        fill={theme.newPalette.common.white}
        stroke="none"
      />
    </svg>
  );
}

function CheckboxIconDisabled({ size = 16, viewBox = '0 0 16 16' }: DropDownProps) {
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
    </svg>
  );
}

export default CheckboxIcon;
export { CheckboxIconDisabled, CheckboxIconDropDown, CheckboxIconSelectAll };
