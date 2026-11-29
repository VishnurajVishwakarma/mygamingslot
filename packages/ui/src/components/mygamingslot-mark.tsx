import type { SVGProps } from "react";

export function MyGamingSlotMark(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" focusable="false" {...props}>
      <path d="M7 8h19v7H14v12H7V8Z" fill="currentColor" />
      <path d="M57 8H38v7h12v12h7V8Z" fill="currentColor" />
      <path d="M7 56h19v-7H14V37H7v19Z" fill="currentColor" />
      <path d="M57 56H38v-7h12V37h7v19Z" fill="#BD7955" />
      <path d="M27 20v24l20-12-20-12Z" fill="currentColor" />
    </svg>
  );
}
