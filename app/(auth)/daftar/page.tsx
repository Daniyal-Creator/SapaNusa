import type { Metadata } from "next";
import { AuthPage } from "@/components/auth/auth-page";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.auth.signUpTab,
};

export default function SignUpPage({ searchParams }: PageProps<"/daftar">) {
  return <AuthPage mode="sign-up" searchParams={searchParams} />;
}
