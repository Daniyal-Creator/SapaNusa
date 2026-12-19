import Image from "next/image";
import Link from "next/link";
import { UI_TEXT } from "@/lib/ui-text";

const LOGO_IMAGE_PATH = "/brand/sapanusa-logo.png";
const LOGO_IMAGE_SIZE_PX = 44;

type LogoMarkProps = { className?: string };

// Gambar logo tanpa teks; alt kosong karena nama aplikasi selalu tampil di sebelahnya.
export function LogoMark({ className = "h-11 w-11" }: LogoMarkProps) {
  return (
    <Image
      src={LOGO_IMAGE_PATH}
      alt=""
      width={LOGO_IMAGE_SIZE_PX}
      height={LOGO_IMAGE_SIZE_PX}
      priority
      className={`shrink-0 ${className}`}
    />
  );
}

type LogoProps = { href?: string; className?: string };

export function Logo({ href = "/belajar", className = "" }: LogoProps) {
  return (
    <Link
      href={href}
      className={`items-center gap-2 text-heading ${className}`}
    >
      <LogoMark />
      <span className="font-heading text-2xl font-extrabold">
        {UI_TEXT.appName}
      </span>
    </Link>
  );
}
