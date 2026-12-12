import { Suspense } from "react";
import { LANGUAGE_QUERY_PARAM } from "@/lib/language-query";
import { findPreferredLanguage } from "@/lib/preferred-language";
import { AuthForm, type AuthMode } from "./auth-form";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

type AuthPageProps = {
  mode: AuthMode;
  searchParams: SearchParams;
};

// Form tampil langsung dari kerangka statis; versi yang membawa ?bahasa= menyusul saat permintaan dibaca.
export function AuthPage({ mode, searchParams }: AuthPageProps) {
  return (
    <Suspense fallback={<AuthForm mode={mode} />}>
      <AuthFormWithLanguage mode={mode} searchParams={searchParams} />
    </Suspense>
  );
}

async function AuthFormWithLanguage({ mode, searchParams }: AuthPageProps) {
  const language = findPreferredLanguage(
    (await searchParams)[LANGUAGE_QUERY_PARAM],
  );
  return <AuthForm mode={mode} preferredLanguageCode={language?.code} />;
}
