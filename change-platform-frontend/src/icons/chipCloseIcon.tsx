// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

function ChipCloseIcon({ size = 8, color, viewBox = '0 0 8 8' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.icon.blue;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M0.147202 0.464318C-0.0480602 0.65958 -0.0480601 0.976162 0.147202 1.17142L2.97529 3.99951L0.146447 6.82835C-0.0488155 7.02362 -0.0488155 7.3402 0.146447 7.53546C0.341709 7.73072 0.658291 7.73072 0.853553 7.53546L3.6824 4.70662L6.51116 7.53539C6.70642 7.73065 7.02301 7.73065 7.21827 7.53539C7.41353 7.34012 7.41353 7.02354 7.21827 6.82828L4.3895 3.99951L7.21751 1.1715C7.41278 0.976238 7.41278 0.659655 7.21751 0.464393C7.02225 0.269131 6.70567 0.269131 6.51041 0.464393L3.6824 3.2924L0.854309 0.464318C0.659047 0.269056 0.342464 0.269056 0.147202 0.464318Z"
        fill={colorFill}
      />
    </svg>
  );
}

export default ChipCloseIcon;
