function UpVectorIcon({ width, height, color, size, ...props }) {
  switch (size) {
    case 'large':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 28 18"
          fill="none"
          {...props}
        >
          <path
            d="M15.4762 1.61481C14.6832 0.747374 13.3168 0.747375 12.5238 1.61482L0.607344 14.6506C-0.565908 15.934 0.344611 18 2.08351 18L25.9165 18C27.6554 18 28.5659 15.934 27.3927 14.6506L15.4762 1.61481Z"
            fill={color}
          />
        </svg>
      );
    case 'medium':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 12 8"
          fill="none"
          {...props}
        >
          <path
            d="M7.51186 0.745742C6.71431 -0.175181 5.28569 -0.175181 4.48814 0.745742L1.07171 4.69069C-0.050037 5.98598 0.870069 8 2.58357 8L9.41643 8C11.1299 8 12.05 5.98598 10.9283 4.69069L7.51186 0.745742Z"
            fill={color}
          />
        </svg>
      );
    case 'small':
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 12 8"
          fill="none"
          {...props}
        >
          <path
            d="M7.51186 0.745742C6.71431 -0.175181 5.28569 -0.175181 4.48814 0.745742L1.07171 4.69069C-0.050037 5.98598 0.870069 8 2.58357 8L9.41643 8C11.1299 8 12.05 5.98598 10.9283 4.69069L7.51186 0.745742Z"
            fill={color}
          />
        </svg>
      );
  }
}

function DownVectorIcon({ width, height, color, size, ...props }) {
  switch (size) {
    case 'large':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 28 18"
          fill="none"
          {...props}
        >
          <path
            d="M15.4762 16.3862C14.6832 17.2536 13.3168 17.2536 12.5238 16.3862L0.607344 3.3504C-0.565908 2.06694 0.344611 0.000979417 2.08351 0.000979265L25.9165 0.000977182C27.6554 0.00097703 28.5659 2.06694 27.3927 3.3504L15.4762 16.3862Z"
            fill={color}
          />
        </svg>
      );
    case 'medium':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 12 8"
          fill="none"
          {...props}
        >
          <path
            d="M4.48814 7.25523C5.28569 8.17616 6.71431 8.17616 7.51186 7.25523L10.9283 3.31028C12.05 2.015 11.1299 0.000977798 9.41643 0.000977648L2.58357 0.000977051C0.870065 0.000976901 -0.0500363 2.015 1.07172 3.31028L4.48814 7.25523Z"
            fill={color}
          />
        </svg>
      );
    case 'small':
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 12 8"
          fill="none"
          {...props}
        >
          <path
            d="M7.51186 7.25523C6.71431 8.17616 5.28569 8.17616 4.48814 7.25523L1.07171 3.31028C-0.050037 2.015 0.870069 0.000977798 2.58357 0.000977648L9.41643 0.000977051C11.1299 0.000976901 12.05 2.015 10.9283 3.31028L7.51186 7.25523Z"
            fill={color}
          />
        </svg>
      );
  }
}

function RightVectorIcon({ width, height, color, size, ...props }) {
  switch (size) {
    case 'large':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 18 29"
          fill="none"
          {...props}
        >
          <path
            d="M16.3852 15.9767C17.2526 15.1837 17.2526 13.8173 16.3852 13.0243L3.34942 1.10783C2.06597 -0.0654196 2.85482e-06 0.845099 2.7028e-06 2.584L6.19261e-07 26.417C4.67241e-07 28.1559 2.06597 29.0664 3.34942 27.8931L16.3852 15.9767Z"
            fill={color}
          />
        </svg>
      );
    case 'medium':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 8 12"
          fill="none"
          {...props}
        >
          <path
            d="M7.25426 7.51235C8.17518 6.7148 8.17518 5.28617 7.25426 4.48863L3.30931 1.0722C2.01402 -0.0495488 1.23528e-06 0.870557 1.08548e-06 2.58406L4.88131e-07 9.41692C3.38332e-07 11.1304 2.01402 12.0505 3.30931 10.9288L7.25426 7.51235Z"
            fill={color}
          />
        </svg>
      );
    case 'small':
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 8 12"
          fill="none"
          {...props}
        >
          <path
            d="M7.25426 7.51235C8.17518 6.7148 8.17518 5.28617 7.25426 4.48863L3.30931 1.0722C2.01402 -0.0495488 1.23528e-06 0.870557 1.08548e-06 2.58406L4.88131e-07 9.41692C3.38332e-07 11.1304 2.01402 12.0505 3.30931 10.9288L7.25426 7.51235Z"
            fill={color}
          />
        </svg>
      );
  }
}

function LeftVectorIcon({ width, height, color, size, ...props }) {
  switch (size) {
    case 'large':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 18 29"
          fill="none"
          {...props}
        >
          <path
            d="M1.61481 13.0243C0.747374 13.8173 0.747375 15.1837 1.61482 15.9767L14.6506 27.8931C15.934 29.0664 18 28.1559 18 26.417L18 2.58401C18 0.845107 15.934 -0.0654164 14.6506 1.10784L1.61481 13.0243Z"
            fill={color}
          />
        </svg>
      );
    case 'medium':
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 8 12"
          fill="none"
          {...props}
        >
          <path
            d="M0.745742 4.48912C-0.175181 5.28666 -0.175181 6.71529 0.745742 7.51283L4.69069 10.9293C5.98598 12.051 8 11.1309 8 9.4174L8 2.58455C8 0.871042 5.98598 -0.0490597 4.69069 1.07269L0.745742 4.48912Z"
            fill={color}
          />
        </svg>
      );
    case 'small':
    default:
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width={width}
          height={height}
          viewBox="0 0 8 12"
          fill="none"
          {...props}
        >
          <path
            d="M0.745742 4.48863C-0.175181 5.28617 -0.175181 6.7148 0.745742 7.51235L4.69069 10.9288C5.98598 12.0505 8 11.1304 8 9.41691L8 2.58406C8 0.870554 5.98598 -0.049548 4.69069 1.0722L0.745742 4.48863Z"
            fill={color}
          />
        </svg>
      );
  }
}

export { UpVectorIcon, DownVectorIcon, RightVectorIcon, LeftVectorIcon };
