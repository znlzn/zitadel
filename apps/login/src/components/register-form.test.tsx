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

  test("method rows are equal, full-width rows one under another with the badge on the passkey row", async () => {
    setWebAuthn(true);
    const { getByTestId } = render(
      <RegisterForm legal={defaultLegal} organization="org-1" idpCount={0} loginSettings={passkeyAndPassword} />,
    );

    const tiles = getByTestId("method-tiles");
    expect(tiles).toHaveClass("flex-col");
    expect(tiles).not.toHaveClass("flex-row", "sm:flex-row");
    for (const id of ["passkey-radio", "password-radio"]) {
      expect(getByTestId(id)).toHaveClass("w-full", "min-w-0", "min-h-12");
    }
    expect(getByTestId("passkey-radio")).toContainElement(getByTestId("passkey-recommended"));
    expect(getByTestId("password-radio")).not.toContainElement(getByTestId("passkey-recommended"));
  });

  test("the submit button is full width and stays primary-coloured (faded, not grey) while disabled", async () => {
    setWebAuthn(true);
    const { getByTestId } = render(
      <RegisterForm legal={defaultLegal} organization="org-1" idpCount={0} loginSettings={passkeyAndPassword} />,
    );

    const submit = getByTestId("submit-button");
    expect(submit).toBeDisabled();
    expect(submit).toHaveClass("w-full", "font-semibold", "disabled:opacity-50");
    expect(submit.className).not.toMatch(/disabled:bg-gray/);
  });

  test("shows the back button by default and hides it when registration is the start screen", async () => {
    setWebAuthn(true);
    const withBack = render(
      <RegisterForm legal={defaultLegal} organization="org-1" idpCount={0} loginSettings={passkeyAndPassword} />,
    );
    expect(withBack.queryByText("back")).toBeInTheDocument();
    cleanup();

    const noBack = render(
      <RegisterForm
        legal={defaultLegal}
        organization="org-1"
        idpCount={0}
        loginSettings={passkeyAndPassword}
        showBack={false}
      />,
    );
    expect(noBack.queryByText("back")).not.toBeInTheDocument();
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
    // links look like in the PWA: primary colour, no standing underline
    expect(getByTestId("already-exists-sign-in")).toHaveClass("ztdl-link");
    expect(getByTestId("already-exists-sign-in").className).not.toMatch(/(^|\s)underline(\s|$)/);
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
