import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { create } from "@zitadel/client";
import { LegalAndSupportSettingsSchema } from "@zitadel/proto/zitadel/settings/v2/legal_settings_pb";
import { LoginSettingsSchema, PasskeysType } from "@zitadel/proto/zitadel/settings/v2/login_settings_pb";
import { afterEach, describe, expect, test, vi } from "vitest";
import { RegisterForm } from "./register-form";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("@/lib/actions/register", () => ({
  registerUser: vi.fn(),
}));

vi.mock("@/lib/actions/flow", () => ({
  handleServerActionResponse: vi.fn(),
}));

const defaultLegal = create(LegalAndSupportSettingsSchema, {});
const passkeyAndPassword = create(LoginSettingsSchema, {
  allowLocalAuthentication: true,
  passkeysType: PasskeysType.ALLOWED,
});

function setWebAuthn(supported: boolean) {
  Object.defineProperty(window, "PublicKeyCredential", {
    configurable: true,
    writable: true,
    value: supported ? function PublicKeyCredential() {} : undefined,
  });
}

describe("RegisterForm", () => {
  afterEach(() => {
    cleanup();
    setWebAuthn(false);
  });

  test("defaults to the passkey and marks it as recommended when WebAuthn works", async () => {
    setWebAuthn(true);
    const { getByTestId } = render(
      <RegisterForm legal={defaultLegal} organization="org-1" idpCount={0} loginSettings={passkeyAndPassword} />,
    );

    expect(getByTestId("passkey-recommended")).toBeInTheDocument();
    expect(getByTestId("passkey-benefit")).toBeInTheDocument();
    expect(getByTestId("passkey-radio")).toHaveAttribute("aria-checked", "true");
  });

  test("falls back to the password and hides the recommendation without WebAuthn", async () => {
    setWebAuthn(false);
    const { getByTestId, queryByTestId } = render(
      <RegisterForm legal={defaultLegal} organization="org-1" idpCount={0} loginSettings={passkeyAndPassword} />,
    );

    await waitFor(() => expect(getByTestId("password-radio")).toHaveAttribute("aria-checked", "true"));
    expect(queryByTestId("passkey-recommended")).not.toBeInTheDocument();
  });

  test("an existing e-mail shows a message with a sign-in link that keeps the request and the e-mail", async () => {
    setWebAuthn(true);
    const { registerUser } = await import("@/lib/actions/register");
    vi.mocked(registerUser).mockResolvedValue({ error: "exists", code: "ALREADY_EXISTS" });

    const { getByTestId, findByTestId } = render(
      <RegisterForm
        legal={defaultLegal}
        organization="org-1"
        requestId="oidc_test"
        idpCount={0}
        loginSettings={passkeyAndPassword}
      />,
    );

    fireEvent.change(getByTestId("firstname-text-input"), { target: { value: "Jan" } });
    fireEvent.change(getByTestId("lastname-text-input"), { target: { value: "Kowalski" } });
    fireEvent.change(getByTestId("email-text-input"), { target: { value: "exists@example.com" } });
    await waitFor(() => expect(getByTestId("submit-button")).toBeEnabled());
    fireEvent.click(getByTestId("submit-button"));

    expect(await findByTestId("already-exists")).toBeInTheDocument();
    const href = getByTestId("already-exists-sign-in").getAttribute("href") ?? "";
    const params = new URLSearchParams(href.split("?")[1]);
    expect(href.startsWith("/loginname?")).toBe(true);
    expect(params.get("requestId")).toBe("oidc_test");
    expect(params.get("loginName")).toBe("exists@example.com");
  });

  test("should autofocus the firstname input on mount", () => {
    const { getByTestId } = render(<RegisterForm legal={defaultLegal} organization="org-1" idpCount={0} />);
    expect(getByTestId("firstname-text-input")).toHaveFocus();
  });
});
