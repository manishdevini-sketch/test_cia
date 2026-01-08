// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  colors?: string[];
  viewBox?: string;
}

function SortIcon({ size = 18, colors, viewBox = '0 0 18 18' }: Props) {
  const theme = useTheme();
  const colorsFill = colors || [theme.palette.grey[875], theme.palette.grey[875]];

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
        d="M5.514 10.8687C5.088 10.8687 4.85713 11.3674 5.13276 11.6922L8.92149 16.1573C9.12118 16.3926 9.48429 16.3926 9.68398 16.1573L13.4727 11.6922C13.7483 11.3674 13.5175 10.8687 13.0915 10.8687L5.514 10.8687Z"
        fill={colorsFill[0]}
      />
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M13.0915 8.73868C13.5175 8.73868 13.7483 8.24001 13.4727 7.91518L9.68398 3.45012C9.48429 3.21479 9.12118 3.21479 8.92149 3.45012L5.13276 7.91518C4.85714 8.24001 5.088 8.73868 5.514 8.73868L13.0915 8.73868Z"
        fill={colorsFill[1]}
      />
    </svg>
  );
}

export default SortIcon;
