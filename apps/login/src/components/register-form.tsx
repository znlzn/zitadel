"use client";

import { registerUser } from "@/lib/actions/register";
import { handleServerActionResponse } from "@/lib/client-utils";
import { REGISTER_ERROR_ALREADY_EXISTS } from "@/lib/register-errors";
import { isWebAuthnSupported } from "@/lib/webauthn-support";
import { LegalAndSupportSettings } from "@zitadel/proto/zitadel/settings/v2/legal_settings_pb";
import { LoginSettings, PasskeysType } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { FieldValues, useForm } from "react-hook-form";
import { Alert, AlertType } from "./alert";
import { AuthenticationMethod, AuthenticationMethodRadio, methods } from "./authentication-method-radio";
import { AutoSubmitForm } from "./auto-submit-form";
import { BackButton } from "./back-button";
import { Button, ButtonVariants } from "./button";
import { TextInput } from "./input";
import { useLayoutOptions } from "./layout-options-provider";
import { PrivacyPolicyCheckboxes } from "./privacy-policy-checkboxes";
import { Spinner } from "./spinner";
import { Translated } from "./translated";

type Inputs =
  | {
      firstname: string;
      lastname: string;
      email: string;
    }
  | FieldValues;

type Props = {
  legal: LegalAndSupportSettings;
  firstname?: string;
  lastname?: string;
  email?: string;
  organization: string;
  requestId?: string;
  loginSettings?: LoginSettings;
  idpCount: number;
  /** Hidden when registration is the start screen: there is nowhere to go back to. */
  showBack?: boolean;
};

export function RegisterForm({
  legal,
  email,
  firstname,
  lastname,
  organization,
  requestId,
  loginSettings,
  idpCount = 0,
  showBack = true,
}: Props) {
  const { register, handleSubmit, formState, watch } = useForm<Inputs>({
    mode: "onChange",
    defaultValues: {
      email: email ?? "",
      firstname: firstname ?? "",
      lastname: lastname ?? "",
    },
  });

  const t = useTranslations("register");

  const [loading, setLoading] = useState<boolean>(false);
  const [selected, setSelected] = useState<AuthenticationMethod>(methods[0]);
  const [webAuthnSupported, setWebAuthnSupported] = useState<boolean>(true);
  const [alreadyExists, setAlreadyExists] = useState<boolean>(false);
  const { compact } = useLayoutOptions();

  // Passkey is the default. A browser without WebAuthn can't create one, so it starts on the password.
  useEffect(() => {
    if (!isWebAuthnSupported()) {
      setWebAuthnSupported(false);
      setSelected(AuthenticationMethod.Password);
    }
  }, []);
  const [error, setError] = useState<string>("");
  const [samlData, setSamlData] = useState<{ url: string; fields: Record<string, string> } | null>(null);

  const router = useRouter();

  async function submitAndRegister(values: Inputs) {
    setLoading(true);
    setAlreadyExists(false);
    try {
      const response = await registerUser({
        email: values.email,
        firstName: values.firstname,
        lastName: values.lastname,
        organization: organization,
        requestId: requestId,
      });

      // branch on the stable code, never on the translated text
      if ("code" in response && response.code === REGISTER_ERROR_ALREADY_EXISTS) {
        setError("");
        setAlreadyExists(true);
        return response;
      }

      handleServerActionResponse(response, router, setSamlData, setError);

      return response;
    } catch {
      setError(t("errors.couldNotRegisterUser"));
    } finally {
      setLoading(false);
    }
  }

  async function submitAndContinue(value: Inputs, withPassword: boolean = false) {
    const registerParams: any = value;

    if (organization) {
      registerParams.organization = organization;
    }

    if (requestId) {
      registerParams.requestId = requestId;
    }

    // redirect user to /register/password if password is chosen
    if (withPassword) {
      return router.push(`/register/password?` + new URLSearchParams(registerParams));
    } else {
      return submitAndRegister(value);
    }
  }

  const { errors } = formState;

  // "Sign in" from the already-exists message: same flow, with the typed e-mail prefilled.
  const signInParams = new URLSearchParams();
  if (requestId) signInParams.set("requestId", requestId);
  if (organization) signInParams.set("organization", organization);
  const typedEmail = watch("email");
  if (typedEmail) signInParams.set("loginName", typedEmail);

  const [tosAndPolicyAccepted, setTosAndPolicyAccepted] = useState(false);

  // Check if legal acceptance is required
  const isLegalAcceptanceRequired = !!(legal?.tosLink || legal?.privacyPolicyLink);
  const canSubmit = formState.isValid && (!isLegalAcceptanceRequired || tosAndPolicyAccepted);

  return (
    <>
      {samlData && <AutoSubmitForm url={samlData.url} fields={samlData.fields} />}
      <form className="w-full">
        <div className={`grid grid-cols-2 ${compact ? "mb-0 gap-x-2 gap-y-1 sm:mb-1 sm:gap-x-3" : "mb-4 gap-4"}`}>
          <div className="">
            <TextInput
              type="firstname"
              autoComplete="firstname"
              autoFocus
              required
              {...register("firstname", { required: t("required.firstname") })}
              label={t("labels.firstname")}
              error={errors.firstname?.message as string}
              data-testid="firstname-text-input"
            />
          </div>
          <div className="">
            <TextInput
              type="lastname"
              autoComplete="lastname"
              required
              {...register("lastname", { required: t("required.lastname") })}
              label={t("labels.lastname")}
              error={errors.lastname?.message as string}
              data-testid="lastname-text-input"
            />
          </div>
          <div className="col-span-2">
            <TextInput
              type="email"
              autoComplete="email"
              required
              {...register("email", { required: t("required.email") })}
              label={t("labels.email")}
              error={errors.email?.message as string}
              data-testid="email-text-input"
            />
          </div>
        </div>
        {(legal?.tosLink || legal?.privacyPolicyLink) && (
          <PrivacyPolicyCheckboxes legal={legal} onChange={setTosAndPolicyAccepted} />
        )}
        {/* show chooser if both methods are allowed */}
        {loginSettings && loginSettings.allowLocalAuthentication && loginSettings.passkeysType == PasskeysType.ALLOWED && (
          <>
            <p className={`ztdl-p block text-left ${compact ? "mt-1 mb-2 sm:mt-2 sm:mb-3" : "mt-4 mb-6"}`}>
              <Translated i18nKey="selectMethod" namespace="register" />
            </p>

            <div className={compact ? "pb-1 sm:pb-2" : "pb-4"}>
              <AuthenticationMethodRadio
                selected={selected}
                selectionChanged={setSelected}
                recommendPasskey={webAuthnSupported}
              />
            </div>
          </>
        )}
        {!loginSettings?.allowLocalAuthentication &&
          loginSettings?.passkeysType !== PasskeysType.ALLOWED &&
          (!loginSettings?.allowExternalIdp || !idpCount) && (
            <div className="py-4">
              <Alert type={AlertType.INFO}>
                <Translated i18nKey="noMethodAvailableWarning" namespace="register" />
              </Alert>
            </div>
          )}

        {error && (
          <div className="py-4">
            <Alert>{error}</Alert>
          </div>
        )}

        {alreadyExists && (
          <div className="py-4" data-testid="already-exists">
            <Alert>
              <Translated i18nKey="errors.alreadyExists" namespace="register" />
            </Alert>
            <p className="ztdl-p mt-3 text-sm">
              <Link href={`/loginname?${signInParams}`} className="ztdl-link" data-testid="already-exists-sign-in">
                <Translated i18nKey="signInInstead" namespace="register" />
              </Link>
            </p>
          </div>
        )}

        <div className={`${compact ? "mt-2 sm:mt-3" : "mt-8"} flex w-full flex-col gap-2`}>
          <Button
            type="submit"
            className="w-full"
            variant={ButtonVariants.Primary}
            disabled={loading || !canSubmit}
            onClick={handleSubmit((values) => {
              const usePasswordToContinue: boolean =
                loginSettings?.allowLocalAuthentication && loginSettings?.passkeysType == PasskeysType.ALLOWED
                  ? !(selected === methods[0]) // choose selection if both available
                  : !!loginSettings?.allowLocalAuthentication; // if password is chosen
              // set password as default if only password is allowed
              return submitAndContinue(values, usePasswordToContinue);
            })}
            data-testid="submit-button"
          >
            {loading && <Spinner className="mr-2 h-5 w-5" />}
            <Translated i18nKey="submit" namespace="register" />
          </Button>
          {showBack && (
            <div className="flex w-full justify-center">
              <BackButton data-testid="back-button" />
            </div>
          )}
        </div>
      </form>
    </>
  );
}
