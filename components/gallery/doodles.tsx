import type { SVGProps } from "react";

type DoodleProps = SVGProps<SVGSVGElement>;

const burstPoints =
  "50.0,1.0 58.9,11.0 71.3,5.9 74.9,18.7 88.3,19.4 86.0,32.6 97.8,39.1 90.0,50.0 97.8,60.9 86.0,67.4 88.3,80.6 74.9,81.3 71.3,94.1 58.9,89.0 50.0,99.0 41.1,89.0 28.7,94.1 25.1,81.3 11.7,80.6 14.0,67.4 2.2,60.9 10.0,50.0 2.2,39.1 14.0,32.6 11.7,19.4 25.1,18.7 28.7,5.9 41.1,11.0";

export function Sparkle(props: Readonly<DoodleProps>) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" {...props}>
      <path d="M12 0c.9 6.6 4.4 10.1 12 12-7.6 1.9-11.1 5.4-12 12-.9-6.6-4.4-10.1-12-12C7.6 10.1 11.1 6.6 12 0Z" />
    </svg>
  );
}

export function Squiggle(props: Readonly<DoodleProps>) {
  return (
    <svg
      viewBox="0 0 220 18"
      fill="none"
      stroke="currentColor"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
      preserveAspectRatio="none"
      aria-hidden="true"
      {...props}
    >
      <path d="M4 11C26 3 40 3 58 10S92 17 112 9 150 2 168 9s30 6 48 0" />
    </svg>
  );
}

export function ScribbleArrow(props: Readonly<DoodleProps>) {
  return (
    <svg
      viewBox="0 0 90 70"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...props}
    >
      <path d="M6 8C34 2 64 14 72 52" />
      <path d="M58 44l14 10 8-16" />
    </svg>
  );
}

export function Burst(props: Readonly<DoodleProps>) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true" {...props}>
      <polygon points={burstPoints} fill="currentColor" stroke="#292524" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}
