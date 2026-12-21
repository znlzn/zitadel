"use client";

import { sendLoginname } from "@/lib/actions/loginname";
import { handleServerActionResponse } from "@/lib/client-utils";
import { isWebAuthnSupported } from "@/lib/webauthn-support";
import { LoginSettings } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Alert } from "./alert";
import { AutoSubmitForm } from "./auto-submit-form";
import { BackButton } from "./back-button";
import { Button, ButtonVariants } from "./button";
import { TextInput } from "./input";
import { Spinner } from "./spinner";
import { Translated } from "./translated";

type Inputs = {
  loginName: string;
};

type Props = {
  loginName: string | undefined;
  requestId: string | undefined;
  loginSettings: LoginSettings | undefined;
  organization?: string;
  defaultOrganization?: string;
  suffix?: string;
  hideSuffix?: boolean;
  submit: boolean;
  allowRegister: boolean;
  /** Show registration as a full-width button below the form instead of a text link. */
  registerAsButton?: boolean;
};

export function UsernameForm({
  loginName,
  requestId,
  organization,
  defaultOrganization,
  suffix,
  hideSuffix,
  loginSettings,
  submit,
  allowRegister,
  registerAsButton = false,
}: Props) {
  const { register, handleSubmit, formState, setFocus } = useForm<Inputs>({
    mode: "onChange",
    defaultValues: {
      loginName: loginName ? loginName : "",
    },
  });

  const t = useTranslations("loginname");

  const router = useRouter();

  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [samlData, setSamlData] = useState<{ url: string; fields: Record<string, string> } | null>(null);
  const [webAuthnSupported, setWebAuthnSupported] = useState<boolean>(false);

  // The passkey button only makes sense in a browser that can use passkeys.
  useEffect(() => {
    setWebAuthnSupported(isWebAuthnSupported());
  }, []);

  const submitLoginName = useCallback(
    async (values: Inputs, organization?: string, deferResponse = false) => {
      setLoading(true);
      setError("");

      try {
        const res = await sendLoginname({
          loginName: values.loginName,
          organization,
          defaultOrganization,
          requestId,
          suffix,
        });

        // the passkey button inspects the response itself before navigating
        if (!deferResponse) {
          handleServerActionResponse(res, router, setSamlData, setError);
        }
        return res;
      } catch {
        setError(t("errors.internalError"));
      } finally {
        setLoading(false);
      }
    },
    [defaultOrganization, requestId, suffix, router, t],
  );

  // A passkey sign-in needs to know the account first (Zitadel can't start a passkey check without a
  // user), so the button asks for the login name when it is empty. With a name it follows the normal
  // routing, which already goes straight to the passkey for a user that has one; otherwise the person
  // stays here with a note and can continue with the regular button.
  const signInWithPasskey = handleSubmit(
    async (values) => {
      const res = await submitLoginName(values, organization, true);
      if (res && "redirect" in res && res.redirect && !res.redirect.startsWith("/passkey")) {
        setError(t("errors.noPasskey"));
      } else if (res) {
        handleServerActionResponse(res, router, setSamlData, setError);
      }
    },
    () => {
      setError(t("errors.enterLoginForPasskey"));
      setFocus("loginName");
    },
  );

  useEffect(() => {
    if (submit && loginName) {
      // When we navigate to this page, we always want to be redirected if submit is true and the parameters are valid.
      submitLoginName({ loginName }, organization);
    }
  }, [submit, loginName, organization, submitLoginName]);

  let inputLabel = t("labels.loginname");
  if (loginSettings?.disableLoginWithEmail && loginSettings?.disableLoginWithPhone) {
    inputLabel = t("labels.username");
  } else if (loginSettings?.disableLoginWithEmail) {
    inputLabel = t("labels.usernameOrPhoneNumber");
  } else if (loginSettings?.disableLoginWithPhone) {
    inputLabel = t("labels.usernameOrEmail");
  }

  const goToRegister = () => {
    const registerParams = new URLSearchParams();
    if (organization) {
      registerParams.append("organization", organization);
    }
    if (requestId) {
      registerParams.append("requestId", requestId);
    }

    router.push("/register?" + registerParams);
  };

  return (
    <>
      {samlData && <AutoSubmitForm url={samlData.url} fields={samlData.fields} />}
      <form className="w-full">
        <div className="">
          <TextInput
            type="text"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            autoFocus
            {...register("loginName", { required: t("required.loginName") })}
            label={inputLabel}
            data-testid="username-text-input"
            suffix={hideSuffix ? undefined : suffix}
          />
          {allowRegister && !registerAsButton && (
            <button
              className="hover:text-primary-light-500 dark:hover:text-primary-dark-500 text-sm transition-all"
              onClick={goToRegister}
              type="button"
              disabled={loading}
              data-testid="register-button"
            >
              <Translated i18nKey="registerLink" namespace="loginname" />
            </button>
          )}
        </div>

        {error && (
          <div className="py-4" data-testid="error">
            <Alert>{error}</Alert>
          </div>
        )}
        <div className="mt-4 flex w-full flex-row items-center">
          <BackButton data-testid="back-button" />
          <span className="flex-grow"></span>
          <Button
            data-testid="submit-button"
            type="submit"
            className="self-end"
            variant={ButtonVariants.Primary}
            disabled={loading || !formState.isValid}
            onClick={handleSubmit((e) => submitLoginName(e, organization))}
          >
            {loading && <Spinner className="mr-2 h-5 w-5" />}
            <Translated i18nKey="submit" namespace="loginname" />
          </Button>
        </div>
        {webAuthnSupported && (
          <Button
            className="mt-4 w-full justify-center"
            variant={ButtonVariants.Secondary}
            onClick={signInWithPasskey}
            type="button"
            disabled={loading}
            data-testid="passkey-button"
          >
            <Translated i18nKey="signInWithPasskey" namespace="loginname" />
          </Button>
        )}
        {allowRegister && registerAsButton && (
          <Button
            className="mt-4 w-full justify-center"
            variant={ButtonVariants.Secondary}
            onClick={goToRegister}
            type="button"
            disabled={loading}
            data-testid="register-button"
          >
            <Translated i18nKey="register" namespace="loginname" />
          </Button>
        )}
      </form>
    </>
  );
}
