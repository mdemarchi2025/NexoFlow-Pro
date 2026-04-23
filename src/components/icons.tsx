
// User Cliente. Arquivo que define componentes de ícones SVG customizados, como o logo da aplicação.
import type { SVGProps } from "react";
import Image from "next/image";

export function Logo(props: Omit<React.ComponentProps<typeof Image>, 'src' | 'alt'> & { alt?: string }) {
  return (
    <Image
      src="https://i.postimg.cc/90S6L3hy/Copilot-20250803-110000.png"
      alt={props.alt || "OpenMid Logo"}
      width={props.width || 32}
      height={props.height || 32}
      {...props}
    />
  );
}

export function UserPlus(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="8.5" cy="7" r="4" />
      <line x1="20" y1="8" x2="20" y2="14" />
      <line x1="17" y1="11" x2="23" y2="11" />
    </svg>
  );
}
