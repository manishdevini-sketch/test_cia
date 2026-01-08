// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  width?: string;
  height?: string;
  color?: string;
  viewBox?: string;
}

function TrendArrowIcon({ width = '9', height = '11', color, viewBox = '0 0 9 11' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[450];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={width}
      height={height}
      viewBox={viewBox}
      fill="none"
    >
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M3.95574 10.7763L0.278749 7.22199C-0.56657 6.39235 0.701549 5.14786 1.54703 5.97751L3.12625 7.52722C3.39086 7.78689 3.60305 7.69987 3.60305 7.33539L3.60305 0.879974C3.60305 0.393785 4.00468 7.00201e-07 4.49984 7.86777e-07C4.99532 8.7341e-07 5.39663 0.393785 5.39663 0.879974L5.39663 7.33539C5.39663 7.69865 5.61023 7.78567 5.87359 7.52722L7.45297 5.97751C8.29845 5.14786 9.56657 6.39235 8.72125 7.222L5.07455 10.7742C4.76662 11.0742 4.26523 11.0756 3.95574 10.7763Z"
        fill={colorFill}
      />
    </svg>
  );
}

export default TrendArrowIcon;
