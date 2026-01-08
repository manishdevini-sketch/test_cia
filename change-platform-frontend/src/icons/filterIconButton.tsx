// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  color?: string;
  width?: string;
  height?: string;
  viewBox?: string;
}

function FilterIconButton({ width = '16', height = '10', viewBox = '0 0 16 10', color }: Props) {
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
      <rect width="16" height="2" rx="1" fill={colorFill} />
      <rect x="2" y="4" width="12" height="2" rx="1" fill={colorFill} />
      <rect x="4" y="8" width="8" height="2" rx="1" fill={colorFill} />
    </svg>
  );
}

export default FilterIconButton;
