import Link from "next/link";
import { UI_TEXT } from "@/lib/ui-text";

type LogoProps = { href?: string; className?: string };

export function Logo({ href = "/belajar", className = "" }: LogoProps) {
  return (
    <Link
      href={href}
      className={`items-center gap-2.5 text-heading ${className}`}
    >
      <svg viewBox="0 0 34 40" aria-hidden="true" className="h-10 w-auto">
        <path
          d="M17 39C8 28 2 22 2 15a15 15 0 0 1 30 0c0 7-6 13-15 24Z"
          strokeWidth="2"
          className="fill-primary stroke-border-deco"
        />
        <circle cx="17" cy="15" r="6" className="fill-gold" />
      </svg>
      <span className="font-heading text-2xl font-extrabold">
        {UI_TEXT.appName}
      </span>
    </Link>
  );
}
