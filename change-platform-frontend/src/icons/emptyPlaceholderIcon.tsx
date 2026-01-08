// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

function EmptyPlaceholderIcon({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[625];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <path d="M19 13H5V11H19V13Z" fill={colorFill} />
    </svg>
  );
}

export default EmptyPlaceholderIcon;
