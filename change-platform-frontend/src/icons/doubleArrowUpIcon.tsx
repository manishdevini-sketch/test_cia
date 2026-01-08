import { SvgIcon, SvgIconProps } from '@mui/material';

const doubleArrowUpIconifyIcon = {
  body: `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M2.66602 8.99935L3.60602 9.93935L7.33268 6.21935V13.3327H8.66602V6.21935L12.386 9.94602L13.3327 8.99935L7.99935 3.66602L2.66602 8.99935Z"
        fill="currentColor"
      />
      <path
        d="M2.66602 5.33333L3.60602 6.27333L7.33268 2.55333L7.99935 2L8.66602 2.55333L12.386 6.28L13.3327 5.33333L7.99935 0L2.66602 5.33333Z"
        fill="currentColor"
      />
    </svg>`,
  width: 16,
  height: 16,
};

const DoubleArrowUpIcon = (props: SvgIconProps) => (
  <SvgIcon {...props}>
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16" fill="none">
      <path
        d="M2.66602 8.99935L3.60602 9.93935L7.33268 6.21935V13.3327H8.66602V6.21935L12.386 9.94602L13.3327 8.99935L7.99935 3.66602L2.66602 8.99935Z"
        fill="currentColor"
      />
      <path
        d="M2.66602 5.33333L3.60602 6.27333L7.33268 2.55333L7.99935 2L8.66602 2.55333L12.386 6.28L13.3327 5.33333L7.99935 0L2.66602 5.33333Z"
        fill="currentColor"
      />
    </svg>
  </SvgIcon>
);

export { doubleArrowUpIconifyIcon };
export default DoubleArrowUpIcon;
