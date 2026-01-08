// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

function TickIcon({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[450];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <path
        d="M8.79922 15.8998L4.59922 11.6998L3.19922 13.0998L8.79922 18.6998L20.7992 6.6998L19.3992 5.2998L8.79922 15.8998Z"
        fill={colorFill}
      />
    </svg>
  );
}

export default TickIcon;
