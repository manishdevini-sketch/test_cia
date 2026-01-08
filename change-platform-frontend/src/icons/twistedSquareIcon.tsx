import React from 'react';

// mui
import { useTheme } from '@mui/material';

// type
interface Props {
  size?: number;
  color?: string;
  viewBox?: string;
}

const TwistedSquareIcon: React.FC = ({ size = 24, color, viewBox = '0 0 24 24' }: Props) => {
  const theme = useTheme();
  const colorFill = color || theme.palette.chart.violet[7];

  return (
    <svg
      width={size}
      height={size}
      viewBox={viewBox}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <g clip-path="url(#clip0_308_17648)">
        <rect x="0.5" y="0.500977" width="22.9972" height="22.9972" stroke={colorFill} />
        <rect x="6.49902" y="6.5" width="10.9986" height="10.9986" stroke={colorFill} />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M20.9957 0H19.9959V16.998H17.9961V17.9979L19.9959 17.9979H20.9957L20.9957 16.998L20.9957 0Z"
          fill={colorFill}
        />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M2.99938 23.998H3.99926V7.00004H5.99902V6.00015L3.99926 6.00016H2.99938V7.00004V23.998Z"
          fill={colorFill}
        />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M0 3.00133L0 4.00121L16.998 4.00121V6.00098H17.9979V4.00121V3.00133L16.998 3.00133L0 3.00133Z"
          fill={colorFill}
        />
        <path
          fill-rule="evenodd"
          clip-rule="evenodd"
          d="M23.9941 20.9977V19.9978H6.99613V17.998H5.99625V19.9978V20.9977L6.99613 20.9977L23.9941 20.9977Z"
          fill={colorFill}
        />
      </g>
      <defs>
        <clipPath id="clip0_308_17648">
          <rect width={size} height={size} fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

export default TwistedSquareIcon;
