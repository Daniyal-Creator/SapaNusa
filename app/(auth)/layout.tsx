import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/shell/logo";
import { HOME_PATH } from "@/lib/auth-paths";
import { UI_TEXT } from "@/lib/ui-text";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-6 px-5 py-8 lg:max-w-content lg:justify-center lg:px-8">
        <div className="flex w-full flex-col items-center gap-3 lg:grid lg:grid-cols-[1fr_auto_1fr]">
          <Link
            href={HOME_PATH}
            className="inline-flex min-h-11 items-center gap-1.5 self-start rounded-full px-1 text-sm font-bold text-muted transition-colors hover:text-primary lg:justify-self-start"
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            {UI_TEXT.auth.backHome}
          </Link>
          <Logo href={HOME_PATH} className="flex" />
        </div>
        {children}
      </main>
      <div className="ornament-tumpal" />
    </div>
  );
}
