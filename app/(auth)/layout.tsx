import { Logo } from "@/components/shell/logo";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-6 px-5 py-8 lg:max-w-content lg:justify-center lg:px-8">
        <Logo href="/" className="flex" />
        {children}
      </main>
      <div className="ornament-tumpal" />
    </div>
  );
}
