// mui
import { useTheme } from '@mui/material';

// type
interface AddIconProps {
  color?: string;
  width?: string;
  height?: string;
  viewBox?: string;
}

const AddIcon = ({ color, width = '19', height = '20', viewBox = '0 0 19 20' }: AddIconProps) => {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[750];

  return (
    <svg
      width={width}
      height={height}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <path
        d="M17.6665 8.83335H10.6665V1.83335C10.6665 1.18902 10.1442 0.666687 9.49984 0.666687C8.85551 0.666687 8.33317 1.18902 8.33317 1.83335V8.83335H1.33317C0.688838 8.83335 0.166504 9.35569 0.166504 10C0.166504 10.6444 0.688838 11.1667 1.33317 11.1667H8.33317V18.1667C8.33317 18.811 8.85551 19.3334 9.49984 19.3334C10.1442 19.3334 10.6665 18.811 10.6665 18.1667V11.1667H17.6665C18.3108 11.1667 18.8332 10.6444 18.8332 10C18.8332 9.35569 18.3108 8.83335 17.6665 8.83335Z"
        fill={colorFill}
      />
    </svg>
  );
};

export default AddIcon;
