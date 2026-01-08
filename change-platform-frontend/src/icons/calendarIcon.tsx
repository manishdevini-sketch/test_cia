// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

function CalendarIcon({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[1000];

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.333 5.99984H16.6663V4.6665H15.333V5.99984H8.66634V4.6665H7.33301V5.99984H6.66634C5.93301 5.99984 5.33301 6.59984 5.33301 7.33317V17.9998C5.33301 18.7332 5.93301 19.3332 6.66634 19.3332H17.333C18.0663 19.3332 18.6663 18.7332 18.6663 17.9998V7.33317C18.6663 6.59984 18.0663 5.99984 17.333 5.99984ZM17.333 17.9998H6.66634V10.6665H17.333V17.9998ZM17.333 9.33317H6.66634V7.33317H17.333V9.33317Z"
        fill={colorFill}
      />
    </svg>
  );
}

function CalendarIconDisabled({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[625];

  return <CalendarIcon size={size} color={colorFill} viewBox={viewBox} />;
}

function CalendarIconUnselected({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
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

export default CalendarIcon;
export { CalendarIconDisabled };
export { CalendarIconUnselected };
