import { cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { UsernameForm } from "./username-form";

const push = vi.fn();

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push }),
}));

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string) => key,
}));

vi.mock("@/lib/actions/loginname", () => ({
  sendLoginname: vi.fn(),
}));

function setWebAuthn(supported: boolean) {
  Object.defineProperty(window, "PublicKeyCredential", {
    configurable: true,
    writable: true,
    value: supported ? function PublicKeyCredential() {} : undefined,
  });
}

function renderForm(overrides: Partial<React.ComponentProps<typeof UsernameForm>> = {}) {
  return render(
    <UsernameForm
      loginName=""
      requestId="oidc_test"
      loginSettings={undefined}
      submit={false}
      allowRegister={true}
      {...overrides}
    />,
  );
}

describe("UsernameForm", () => {
  afterEach(() => {
    cleanup();
    setWebAuthn(false);
    vi.clearAllMocks();
  });

  test("hides the passkey button without WebAuthn", () => {
    setWebAuthn(false);
    const { queryByTestId } = renderForm();
    expect(queryByTestId("passkey-button")).not.toBeInTheDocument();
  });

  test("an empty login name makes the passkey button ask for it instead of submitting", async () => {
    setWebAuthn(true);
    const { sendLoginname } = await import("@/lib/actions/loginname");
    const { findByTestId, getByTestId } = renderForm();

    fireEvent.click(await findByTestId("passkey-button"));

    expect(await findByTestId("error")).toHaveTextContent("errors.enterLoginForPasskey");
    expect(getByTestId("username-text-input")).toHaveFocus();
    expect(sendLoginname).not.toHaveBeenCalled();
  });

  test("a login name submits and follows the passkey redirect", async () => {
    setWebAuthn(true);
    const { sendLoginname } = await import("@/lib/actions/loginname");
    vi.mocked(sendLoginname).mockResolvedValue({ redirect: "/passkey?loginName=jan%40example.com" });
    const { findByTestId, getByTestId } = renderForm();

    fireEvent.change(getByTestId("username-text-input"), { target: { value: "jan@example.com" } });
    fireEvent.click(await findByTestId("passkey-button"));

    await waitFor(() =>
      expect(sendLoginname).toHaveBeenCalledWith(expect.objectContaining({ loginName: "jan@example.com" })),
    );
    await waitFor(() => expect(push).toHaveBeenCalledWith("/passkey?loginName=jan%40example.com"));
  });

  test("a user without a passkey stays on the page with a note instead of being redirected", async () => {
    setWebAuthn(true);
    const { sendLoginname } = await import("@/lib/actions/loginname");
    vi.mocked(sendLoginname).mockResolvedValue({ redirect: "/password?loginName=jan%40example.com" });
    const { findByTestId, getByTestId } = renderForm();

    fireEvent.change(getByTestId("username-text-input"), { target: { value: "jan@example.com" } });
    fireEvent.click(await findByTestId("passkey-button"));

    expect(await findByTestId("error")).toHaveTextContent("errors.noPasskey");
    expect(push).not.toHaveBeenCalled();
  });

  test("the register link keeps the request id", async () => {
    const { getByTestId } = renderForm({ organization: "org-1" });

    fireEvent.click(getByTestId("register-button"));

    expect(push).toHaveBeenCalledTimes(1);
    const url = new URLSearchParams(push.mock.calls[0][0].split("?")[1]);
    expect(push.mock.calls[0][0].startsWith("/register?")).toBe(true);
    expect(url.get("requestId")).toBe("oidc_test");
    expect(url.get("organization")).toBe("org-1");
  });

  test("should autofocus the loginName input on mount", () => {
    const { getByTestId } = render(
      <UsernameForm loginName="" requestId={undefined} loginSettings={undefined} submit={false} allowRegister={false} />,
    );
    expect(getByTestId("username-text-input")).toHaveFocus();
  });
});
