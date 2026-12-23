import type { FC, SVGProps } from "react";

const MushroomIcon: FC<SVGProps<SVGSVGElement>> = (props) => (
  <svg
    aria-hidden="true"
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.66667"
    strokeLinecap="round"
    strokeLinejoin="round"
    xmlns="http://www.w3.org/2000/svg"
    {...props}
  >
    <path d="M2.5 10C2.5 8.23189 3.29018 6.5362 4.6967 5.28595C6.10322 4.03571 8.01088 3.33333 10 3.33333C11.9891 3.33333 13.8968 4.03571 15.3033 5.28595C16.7098 6.5362 17.5 8.23189 17.5 10H2.5Z" />
    <path d="M7.91667 10V15C7.91667 15.5525 8.13616 16.0824 8.52686 16.4731C8.91756 16.8638 9.44747 17.0833 10 17.0833C10.5525 17.0833 11.0824 16.8638 11.4731 16.4731C11.8638 16.0824 12.0833 15.5525 12.0833 15V10" />
  </svg>
);

export default MushroomIcon;
