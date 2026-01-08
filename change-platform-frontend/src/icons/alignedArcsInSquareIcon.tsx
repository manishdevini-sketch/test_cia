// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  color?: string;
  size?: number;
  viewBox?: string;
}

const AlignedArcsInSquareIcon = ({ color, size = 24, viewBox = '0 0 24 24' }: Props) => {
  const theme = useTheme();
  const colorFill = color || theme.palette.chart.blue[9];

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clip-path="url(#clip0_308_17799)">
        <rect x="0.5" y="0.5" width={size - 1} height={size - 1} stroke={colorFill} />
        <path
          d="M0.510612 11.567C0.765388 5.57648 5.57648 0.765388 11.567 0.510612V11.567H0.510612Z"
          stroke={colorFill}
        />
        <path
          d="M12.445 11.567C12.6998 5.57648 17.5109 0.765388 23.5014 0.510612V11.567H12.445Z"
          stroke={colorFill}
        />
        <path
          d="M0.510612 23.5006C0.765388 17.5101 5.57648 12.699 11.567 12.4442V23.5006H0.510612Z"
          stroke={colorFill}
        />
        <path
          d="M12.4452 23.5006C12.7 17.5101 17.5111 12.699 23.5016 12.4442V23.5006H12.4452Z"
          stroke={colorFill}
        />
      </g>
      <defs>
        <clipPath id="clip0_308_17799">
          <rect width={size} height={size} fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

export default AlignedArcsInSquareIcon;
