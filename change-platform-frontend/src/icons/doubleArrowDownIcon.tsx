import { ex } from '@fullcalendar/core/internal-common';
import { SvgIcon, SvgIconProps } from '@mui/material';

const doubleArrowDownIconifyIcon = {
  body: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <g clip-path="url(#clip0_23818_11844)">
        <path
          d="M13.334 7.00065L12.394 6.06065L8.66732 9.78065L8.66732 2.66732L7.33399 2.66732L7.33399 9.78065L3.61399 6.05398L2.66732 7.00065L8.00065 12.334L13.334 7.00065Z"
          fill="currentColor"
        />
        <path
          d="M13.334 10.6667L12.394 9.72667L8.66732 13.4467L8.00065 14L7.33399 13.4467L3.61399 9.72L2.66732 10.6667L8.00065 16L13.334 10.6667Z"
          fill="currentColor"
        />
      </g>
      <defs>
        <clipPath id="clip0_23818_11844">
          <rect width="16" height="16" fill="white" transform="translate(16 16) rotate(-180)" />
        </clipPath>
      </defs>
    </svg>`,
  width: 16,
  height: 16,
};

const doubleDashedIcon = {
  body: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <line x1="2" y1="8" x2="14" y2="8" stroke="currentColor" stroke-width="2" stroke-dasharray="4,4" />
    </svg>`,
  width: 16,
  height: 16,
};

const DoubleArrowDownIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <g clip-path="url(#clip0_23818_11844)">
        <path
          d="M13.334 7.00065L12.394 6.06065L8.66732 9.78065L8.66732 2.66732L7.33399 2.66732L7.33399 9.78065L3.61399 6.05398L2.66732 7.00065L8.00065 12.334L13.334 7.00065Z"
          fill="currentColor"
        />
        <path
          d="M13.334 10.6667L12.394 9.72667L8.66732 13.4467L8.00065 14L7.33399 13.4467L3.61399 9.72L2.66732 10.6667L8.00065 16L13.334 10.6667Z"
          fill="currentColor"
        />
      </g>
      <defs>
        <clipPath id="clip0_23818_11844">
          <rect width="16" height="16" fill="white" transform="translate(16 16) rotate(-180)" />
        </clipPath>
      </defs>
    </svg>
  </SvgIcon>
);

export { doubleArrowDownIconifyIcon, doubleDashedIcon };
export default DoubleArrowDownIcon;
