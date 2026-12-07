"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { signIn, signUp, type AccountFormState } from "@/app/(auth)/actions";
import { Nusa } from "@/components/nusa/nusa";
import type { NusaMood } from "@/components/nusa/rigs";
import { Button } from "@/components/ui/button";
import { FormField, INPUT_CLASSES } from "@/components/ui/form-field";
import { UI_TEXT } from "@/lib/ui-text";
import { AuthTabs } from "./auth-tabs";

const text = UI_TEXT.auth;

export type AuthMode = "sign-in" | "sign-up";

const AFTER_AUTH_PATH: Record<AuthMode, string> = {
  "sign-in": "/belajar",
  "sign-up": "/onboarding",
};

const INITIAL_STATE: AccountFormState = {
  status: "idle",
  fieldErrors: {},
  values: { nickname: "", email: "" },
};

export function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";
  const [state, formAction, isPending] = useActionState(
    isSignUp ? signUp : signIn,
    INITIAL_STATE,
  );
  const [focusMood, setFocusMood] = useState<NusaMood>("wave");
  const isSuccess = state.status === "success";
  const mood: NusaMood = isSuccess ? "happy" : focusMood;

  useEffect(() => {
    if (isSuccess) router.replace(AFTER_AUTH_PATH[mode]);
  }, [isSuccess, mode, router]);

  const lookAtField = () => setFocusMood("talk");
  const relax = () => setFocusMood("idle");

  return (
    <div className="grid w-full items-center lg:grid-cols-2 lg:gap-10">
      <div className="flex justify-center lg:ornament-kawung lg:rounded-[2rem] lg:border-2 lg:border-border-deco lg:py-16">
        <Nusa outfit="su" mood={mood} className="w-32 lg:w-64" />
      </div>
      <div className="flex flex-col gap-4">
        <AuthTabs mode={mode} />
        <form
          action={formAction}
          noValidate
          className="card flex w-full flex-col gap-4 bg-surface px-5 pt-8 pb-5 lg:pt-6"
        >
          <h1 className="text-center text-3xl">
            {isSignUp ? text.signUpTitle : text.signInTitle}
          </h1>
          <p className="-mt-2 text-center text-muted">
            {isSignUp ? text.signUpIntro : text.signInIntro}
          </p>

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
          <FormField label={text.password} errors={state.fieldErrors.password}>
            {(controlProps) => (
              <input
                {...controlProps}
                name="password"
                type="password"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                placeholder={text.passwordPlaceholder}
                onFocus={() => setFocusMood("think")}
                onBlur={relax}
                className={INPUT_CLASSES}
              />
            )}
          </FormField>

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
          <p className="text-center text-sm text-muted">{text.demoHint}</p>
        </form>
      </div>
    </div>
  );
}
