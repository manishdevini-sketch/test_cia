// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

function MorevertIcon({ size = 31, color, viewBox = '0 0 31 31' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.common.black;

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M15.4509 9.65662C16.5175 9.65662 17.3822 8.79193 17.3822 7.72528C17.3822 6.65864 16.5175 5.79395 15.4509 5.79395C14.3842 5.79395 13.5195 6.65864 13.5195 7.72528C13.5195 8.79193 14.3842 9.65662 15.4509 9.65662Z"
        fill={colorFill}
      />
      <path
        d="M15.4509 17.3821C16.5175 17.3821 17.3822 16.5174 17.3822 15.4507C17.3822 14.3841 16.5175 13.5194 15.4509 13.5194C14.3842 13.5194 13.5195 14.3841 13.5195 15.4507C13.5195 16.5174 14.3842 17.3821 15.4509 17.3821Z"
        fill={colorFill}
      />
      <path
        d="M15.4509 25.1074C16.5175 25.1074 17.3822 24.2427 17.3822 23.1761C17.3822 22.1094 16.5175 21.2448 15.4509 21.2448C14.3842 21.2448 13.5195 22.1094 13.5195 23.1761C13.5195 24.2427 14.3842 25.1074 15.4509 25.1074Z"
        fill={colorFill}
      />
    </svg>
  );
}

export default MorevertIcon;
