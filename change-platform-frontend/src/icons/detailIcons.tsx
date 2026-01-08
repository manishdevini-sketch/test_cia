// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

interface RadioCheckedProps {
  size?: number;
  borderColor?: string;
  ballColor?: string;
}

interface RadioProps {
  size?: number;
  borderColor?: string;
}

function PeopleIcon({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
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
        d="M9 12C10.93 12 12.5 10.43 12.5 8.5C12.5 6.57 10.93 5 9 5C7.07 5 5.5 6.57 5.5 8.5C5.5 10.43 7.07 12 9 12ZM9 7C9.83 7 10.5 7.67 10.5 8.5C10.5 9.33 9.83 10 9 10C8.17 10 7.5 9.33 7.5 8.5C7.5 7.67 8.17 7 9 7ZM9.05 17H4.77C5.76 16.5 7.47 16 9 16C9.11 16 9.23 16.01 9.34 16.01C9.68 15.28 10.27 14.68 10.98 14.2C10.25 14.07 9.56 14 9 14C6.66 14 2 15.17 2 17.5V19H9V17.5C9 17.33 9.02 17.16 9.05 17ZM16.5 14.5C14.66 14.5 11 15.51 11 17.5V19H22V17.5C22 15.51 18.34 14.5 16.5 14.5ZM17.71 12.68C18.47 12.25 19 11.44 19 10.5C19 9.12 17.88 8 16.5 8C15.12 8 14 9.12 14 10.5C14 11.44 14.53 12.25 15.29 12.68C15.65 12.88 16.06 13 16.5 13C16.94 13 17.35 12.88 17.71 12.68Z"
        fill={colorFill}
      />
    </svg>
  );
}

function PersonIcon({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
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
        d="M12 6C13.1 6 14 6.9 14 8C14 9.1 13.1 10 12 10C10.9 10 10 9.1 10 8C10 6.9 10.9 6 12 6ZM12 15C14.7 15 17.8 16.29 18 17V18H6V17.01C6.2 16.29 9.3 15 12 15ZM12 4C9.79 4 8 5.79 8 8C8 10.21 9.79 12 12 12C14.21 12 16 10.21 16 8C16 5.79 14.21 4 12 4ZM12 13C9.33 13 4 14.34 4 17V20H20V17C20 14.34 14.67 13 12 13Z"
        fill={colorFill}
      />
    </svg>
  );
}

function CalendarCheckedIcon({ size = 22, color, viewBox = '0 0 22 22' }: Props) {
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
      <g clipPath="url(#clip0_5178_2803)">
        <path
          d="M19.3333 1.61538H16V0H14.3333V1.61538H7.66667V0H6V1.61538H2.66667C1.75 1.61538 1 2.34231 1 3.23077V19.3846C1 20.2731 1.75 21 2.66667 21H19.3333C20.25 21 21 20.2731 21 19.3846V3.23077C21 2.34231 20.25 1.61538 19.3333 1.61538ZM19.3333 19.3846H2.66667V8.07692H19.3333V19.3846ZM19.3333 6.46154H2.66667V3.23077H6V4.84615H7.66667V3.23077H14.3333V4.84615H16V3.23077H19.3333V6.46154Z"
          fill={colorFill}
        />
        <path
          d="M15.2007 11.3929L10.4353 16.1447C10.3277 16.2493 10.1887 16.3042 10.0496 16.3042C9.91049 16.3042 9.76879 16.2493 9.66382 16.1447L7.23912 13.7283C7.08397 13.574 7 13.37 7 13.1503C7 12.9306 7.0866 12.7267 7.24142 12.5724C7.56156 12.2533 8.08114 12.2559 8.39866 12.5724L10.0335 14.2016H10.0624L14.0406 10.2396C14.3607 9.92057 14.8803 9.92056 15.2004 10.237C15.3552 10.3913 15.4418 10.5979 15.4418 10.815C15.4418 11.032 15.3552 11.2386 15.2004 11.3929H15.2007Z"
          fill={colorFill}
        />
      </g>
      <defs>
        <clipPath id="clip0_5178_2803">
          <rect width={size - 1} height={size - 1} fill="white" transform="translate(0.5 0.5)" />
        </clipPath>
      </defs>
    </svg>
  );
}

function CalendarIconDetail({ size = 22, color, viewBox = '0 0 22 22' }: Props) {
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
      <g clipPath="url(#clip0_5178_2798)">
        <path
          d="M19.3333 1.61538H16V0H14.3333V1.61538H7.66667V0H6V1.61538H2.66667C1.75 1.61538 1 2.34231 1 3.23077V19.3846C1 20.2731 1.75 21 2.66667 21H19.3333C20.25 21 21 20.2731 21 19.3846V3.23077C21 2.34231 20.25 1.61538 19.3333 1.61538ZM19.3333 19.3846H2.66667V8.07692H19.3333V19.3846ZM19.3333 6.46154H2.66667V3.23077H6V4.84615H7.66667V3.23077H14.3333V4.84615H16V3.23077H19.3333V6.46154Z"
          fill={colorFill}
        />
      </g>
      <defs>
        <clipPath id="clip0_5178_2798">
          <rect width={size - 1} height={size - 1} fill="white" transform="translate(0.5 0.5)" />
        </clipPath>
      </defs>
    </svg>
  );
}

function CheckboxChecked({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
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
        d="M19 5V19H5V5H19ZM19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z"
        fill={colorFill}
      />
      <path
        d="M8.29149 1.39291L3.47333 6.14469C3.36455 6.24929 3.22393 6.30421 3.08331 6.30421C2.9427 6.30421 2.79943 6.24929 2.6933 6.14469L0.24177 3.72826C0.0849015 3.57397 0 3.36998 0 3.15031C0 2.93063 0.0875546 2.72665 0.244092 2.57236C0.567778 2.2533 1.09311 2.25592 1.41414 2.57236L3.06706 4.20161H3.09625L7.11845 0.239617C7.44214 -0.079435 7.96747 -0.079435 8.29115 0.237001C8.44769 0.391297 8.53524 0.597896 8.53524 0.814955C8.53524 1.03202 8.44769 1.23861 8.29115 1.39291H8.29149Z"
        fill={colorFill}
        transform="translate(8, 8)"
      />
    </svg>
  );
}

function Checkbox({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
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
        d="M19 5V19H5V5H19ZM19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z"
        fill={colorFill}
      />
    </svg>
  );
}

function CheckboxDisabled({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[850];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <path
        d="M19 5V19H5V5H19ZM19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3Z"
        fill={colorFill}
      />
    </svg>
  );
}

function RadioButtonChecked({ size = 16, borderColor, ballColor }: RadioCheckedProps) {
  const theme = useTheme();
  const borderFill = borderColor || theme.palette.chart.blue[6];
  const ballFill = ballColor || theme.palette.chart.blue[6];

  return (
    <svg width={size} height={size} xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="7" fill="none" stroke={borderFill} strokeWidth="1" />
      <circle cx="8" cy="8" r="3" fill={ballFill} />
    </svg>
  );
}

function RadioButton({ size = 16, borderColor }: RadioProps) {
  const theme = useTheme();
  const borderFill = borderColor || theme.palette.grey[375];

  return (
    <svg width={size} height={size} xmlns="http://www.w3.org/2000/svg">
      <circle cx="8" cy="8" r="7" fill="none" stroke={borderFill} strokeWidth="1" />
    </svg>
  );
}

function SquareForeshadowIcon({ size = 24, color, viewBox = '0 0 25 24' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.grey[450];

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size + 1}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <path
        d="M3.76367 13H5.76367V11H3.76367V13ZM3.76367 17H5.76367V15H3.76367V17ZM5.76367 21V19H3.76367C3.76367 20.1 4.65367 21 5.76367 21ZM3.76367 9H5.76367V7H3.76367V9ZM15.7637 21H17.7637V19H15.7637V21ZM19.7637 3H9.76367C8.65367 3 7.76367 3.9 7.76367 5V15C7.76367 16.1 8.65367 17 9.76367 17H19.7637C20.8637 17 21.7637 16.1 21.7637 15V5C21.7637 3.9 20.8637 3 19.7637 3ZM19.7637 15H9.76367V5H19.7637V15ZM11.7637 21H13.7637V19H11.7637V21ZM7.76367 21H9.76367V19H7.76367V21Z"
        fill={colorFill}
      />
    </svg>
  );
}

function HashIcon({ size = 24, color, viewBox = '0 0 24 24' }: Props) {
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
        d="M20 10V8H16V4H14V8H10V4H8V8H4V10H8V14H4V16H8V20H10V16H14V20H16V16H20V14H16V10H20ZM14 14H10V10H14V14Z"
        fill={colorFill}
      />
    </svg>
  );
}

function ArrowDropDownIcon({ size = 12, color, viewBox = '0 0 12 12' }: Props) {
  const theme = useTheme();
  const colorFill = color || theme.palette.common.black;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
    >
      <g clipPath="url(#clip0_5546_1938)">
        <path
          d="M6 8.24998L2.25 4.49998L2.775 3.97498L6 7.19998L9.225 3.97498L9.75 4.49998L6 8.24998Z"
          fill={colorFill}
        />
      </g>
      <defs>
        <clipPath id="clip0_5546_1938">
          <rect width="12" height="12" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
}

export {
  PeopleIcon,
  PersonIcon,
  CalendarCheckedIcon,
  CalendarIconDetail,
  CheckboxChecked,
  Checkbox,
  CheckboxDisabled,
  RadioButtonChecked,
  RadioButton,
  SquareForeshadowIcon,
  HashIcon,
  ArrowDropDownIcon,
};
