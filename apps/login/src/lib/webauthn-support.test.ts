import { afterEach, describe, expect, test } from "vitest";
import { isWebAuthnSupported } from "./webauthn-support";

describe("isWebAuthnSupported", () => {
  const original = Object.getOwnPropertyDescriptor(window, "PublicKeyCredential");

  afterEach(() => {
    if (original) {
      Object.defineProperty(window, "PublicKeyCredential", original);
    } else {
      delete (window as any).PublicKeyCredential;
    }
  });

  test("is true when the browser exposes PublicKeyCredential", () => {
    Object.defineProperty(window, "PublicKeyCredential", { configurable: true, writable: true, value: function () {} });
    expect(isWebAuthnSupported()).toBe(true);
  });

  test("is false when the browser has no WebAuthn", () => {
    Object.defineProperty(window, "PublicKeyCredential", { configurable: true, writable: true, value: undefined });
    expect(isWebAuthnSupported()).toBe(false);
  });
});
