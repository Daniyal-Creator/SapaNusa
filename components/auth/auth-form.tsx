"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Suspense, useActionState, useState } from "react";
import { signIn, signUp, type AccountFormState } from "@/app/(auth)/actions";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { Button } from "@/components/ui/button";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { LEARN_PATH, ONBOARDING_PATH, PRIVACY_PATH } from "@/lib/auth-paths";
import { withPreferredLanguage } from "@/lib/language-query";
import { UI_TEXT } from "@/lib/ui-text";
import { doPasswordsMatch } from "@/lib/validators/account";
import { AuthSuccess } from "./auth-success";
import { AuthTabs } from "./auth-tabs";
import { GoogleErrorNotice } from "./google-error-notice";
import { GoogleSignInButton } from "./google-sign-in-button";
import { PasswordField } from "./password-field";
import { LengthRule, MatchRule } from "./password-rules";
import { SignUpStepsPreview } from "./sign-up-steps-preview";

const text = UI_TEXT.auth;

export type AuthMode = "sign-in" | "sign-up";

// Bahasa dari peta landing dibawa ke onboarding. Pengguna lama yang sudah onboarding
// dialihkan halaman onboarding ke /belajar, jadi aman untuk Masuk juga.
function findAfterAuthPath(mode: AuthMode, preferredLanguageCode?: string) {
  if (mode === "sign-in" && !preferredLanguageCode) return LEARN_PATH;
  return withPreferredLanguage(ONBOARDING_PATH, preferredLanguageCode);
}

const INITIAL_STATE: AccountFormState = {
  status: "idle",
  fieldErrors: {},
  values: { nickname: "", email: "" },
};

type AuthFormProps = {
  mode: AuthMode;
  /** Kode bahasa yang sudah dicek dari ?bahasa= di URL. */
  preferredLanguageCode?: string;
};

// Next.js menyembunyikan halaman yang ditinggalkan (Activity) alih-alih melepasnya, jadi hasil
// masuk ikut tersimpan. Tanpa ini, popup "Berhasil masuk" muncul lagi saat pengguna kembali ke
// halaman ini setelah keluar. bfcacheId berganti di setiap kunjungan baru, jadi form mulai bersih.
export function AuthForm(props: AuthFormProps) {
  const { bfcacheId } = useRouter();
  return <AuthFormContent key={bfcacheId} {...props} />;
}

function AuthFormContent({ mode, preferredLanguageCode }: AuthFormProps) {
  const isSignUp = mode === "sign-up";
  const [state, formAction, isPending] = useActionState(
    isSignUp ? signUp : signIn,
    INITIAL_STATE,
  );
  const [focusMood, setFocusMood] = useState<NusaMood>("wave");
  // Nusa sedih saat masuk gagal (sandi salah, Google gagal) sampai pengguna mulai mengisi lagi.
  const [handledState, setHandledState] = useState<AccountFormState | null>(
    null,
  );
  const [hasGoogleFailed, setHasGoogleFailed] = useState(false);
  // Sandi dibaca saat mengetik hanya untuk syarat langsung; yang dikirim tetap isi form-nya.
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  // React mengosongkan form setiap kali aksi selesai, jadi syarat sandi ikut dimulai dari nol.
  const [passwordsTypedFor, setPasswordsTypedFor] = useState(state);
  if (passwordsTypedFor !== state) {
    setPasswordsTypedFor(state);
    setPassword("");
    setConfirmPassword("");
  }
  const isSuccess = state.status === "success";
  const hasUnhandledError =
    (state.status === "error" && handledState !== state) || hasGoogleFailed;
  const mood: NusaMood = isSuccess
    ? "happy"
    : hasUnhandledError
      ? "sad"
      : focusMood;

  const lookAtField = () => {
    setFocusMood("talk");
    setHandledState(state);
    setHasGoogleFailed(false);
  };
  const relax = () => setFocusMood("idle");
  const thinkAboutPassword = () => setFocusMood("think");

  return (
    <div className="grid w-full items-center lg:grid-cols-2 lg:gap-10">
      <div className="flex justify-center lg:ornament-kawung lg:rounded-[2rem] lg:border-2 lg:border-border-deco lg:py-16">
        <Nusa
          outfit="su"
          mood={mood}
          className="w-48 motion-safe:animate-nusa-float lg:w-96"
        />
      </div>
      <div className="flex flex-col gap-4">
        <AuthTabs mode={mode} preferredLanguageCode={preferredLanguageCode} />
        <div className="card flex w-full flex-col gap-4 bg-surface px-5 pt-8 pb-5 lg:pt-6">
          <form action={formAction} noValidate className="flex flex-col gap-4">
            <h1 className="text-center text-3xl">
              {isSignUp ? text.signUpTitle : text.signInTitle}
            </h1>
            <p className="-mt-2 text-center text-muted">
              {isSignUp ? text.signUpIntro : text.signInIntro}
            </p>
            {isSignUp && <SignUpStepsPreview />}

            {isSignUp && (
              <FormField
                label={text.nickname}
                errors={state.fieldErrors.nickname}
              >
                {(controlProps) => (
                  <input
                    {...controlProps}
                    name="nickname"
                    autoComplete="nickname"
                    defaultValue={state.values.nickname}
                    placeholder={text.nicknamePlaceholder}
                    onFocus={lookAtField}
                    onBlur={relax}
                    className={INPUT_CLASSES}
                  />
                )}
              </FormField>
            )}
            <FormField label={text.email} errors={state.fieldErrors.email}>
              {(controlProps) => (
                <input
                  {...controlProps}
                  name="email"
                  type="email"
                  autoComplete="email"
                  defaultValue={state.values.email}
                  placeholder={text.emailPlaceholder}
                  onFocus={lookAtField}
                  onBlur={relax}
                  className={INPUT_CLASSES}
                />
              )}
            </FormField>
            <PasswordField
              name="password"
              label={text.password}
              placeholder={text.passwordPlaceholder}
              errors={state.fieldErrors.password}
              hint={isSignUp && <LengthRule length={password.length} />}
              autoComplete={isSignUp ? "new-password" : "current-password"}
              onValueChange={setPassword}
              onFocus={thinkAboutPassword}
              onBlur={relax}
            />
            {isSignUp && (
              <PasswordField
                name="confirmPassword"
                label={text.confirmPassword}
                placeholder={text.confirmPasswordPlaceholder}
                errors={state.fieldErrors.confirmPassword}
                hint={
                  confirmPassword.length > 0 && (
                    <MatchRule
                      isMatch={doPasswordsMatch(password, confirmPassword)}
                    />
                  )
                }
                autoComplete="new-password"
                onValueChange={setConfirmPassword}
                onFocus={thinkAboutPassword}
                onBlur={relax}
              />
            )}

            <Suspense fallback={null}>
              <GoogleErrorNotice />
            </Suspense>
            {state.formError && (
              <p
                role="alert"
                className="rounded-xl bg-danger-tint px-3 py-2 text-sm font-semibold text-danger"
              >
                {state.formError}
              </p>
            )}

            <Button type="submit" disabled={isPending || isSuccess}>
              {isSuccess
                ? text.success
                : isPending
                  ? text.submitting
                  : isSignUp
                    ? text.signUpAction
                    : text.signInAction}
            </Button>
          </form>
          <p className="flex items-center gap-3 text-sm font-bold text-muted before:h-px before:flex-1 before:bg-border-deco after:h-px after:flex-1 after:bg-border-deco">
            {text.orDivider}
          </p>
          <GoogleSignInButton
            mode={mode}
            preferredLanguageCode={preferredLanguageCode}
            onFailed={() => setHasGoogleFailed(true)}
          />
          {isSignUp ? (
            <p className="text-center text-sm text-muted">
              {text.privacyConsent}{" "}
              <Link
                href={PRIVACY_PATH}
                className="font-bold text-primary underline underline-offset-2"
              >
                {text.privacyLink}
              </Link>
              .
            </p>
          ) : (
            <p className="text-center text-sm text-muted">{text.demoHint}</p>
          )}
        </div>
      </div>
      {isSuccess && (
        <AuthSuccess
          mode={mode}
          greetingName={state.greetingName}
          nextPath={findAfterAuthPath(mode, preferredLanguageCode)}
        />
      )}
    </div>
  );
}
