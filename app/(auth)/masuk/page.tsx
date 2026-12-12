import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.auth.signInTab,
};

export default function SignInPage({ searchParams }: PageProps<"/masuk">) {
  return <AuthPage mode="sign-in" searchParams={searchParams} />;
}
