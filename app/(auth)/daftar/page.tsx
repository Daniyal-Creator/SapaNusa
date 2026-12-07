import type { Metadata } from "next";
import { AuthForm } from "@/components/auth/auth-form";
import { UI_TEXT } from "@/lib/ui-text";

export const metadata: Metadata = {
  title: UI_TEXT.auth.signUpTab,
};

export default function SignUpPage() {
  return <AuthForm mode="sign-up" />;
}
