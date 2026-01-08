// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

const ArcsInSquareIcon = ({ size = 24, color, viewBox = '0 0 24 24' }: Props) => {
  const theme = useTheme();
  const colorFill = color || theme.palette.chart.blue[8];

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clipPath="url(#clip0_308_18061)">
        <rect x="0.5" y="0.5" width={size - 1} height={size - 1} stroke={colorFill} />
        <path
          d="M11.4893 0.500001C11.2346 6.45353 6.45353 11.2346 0.499999 11.4893L0.5 0.5L11.4893 0.500001Z"
          stroke={colorFill}
        />
        <path
          d="M12.5107 23.5C12.7654 17.5465 17.5465 12.7654 23.5 12.5107V23.5H12.5107Z"
          stroke={colorFill}
        />
        <path
          d="M7.4836 0.5C7.23718 4.24375 4.24375 7.23718 0.499999 7.4836L0.5 0.5L7.4836 0.5Z"
          stroke={colorFill}
        />
      </g>
      <defs>
        <clipPath id="clip0_308_18061">
          <rect width={size} height={size} fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

export default ArcsInSquareIcon;
