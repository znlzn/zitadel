/**
 * True when the browser can create and use passkeys (WebAuthn). Server-side and in browsers
 * without WebAuthn it is false, so the UI falls back to the password.
 */
export function isWebAuthnSupported(): boolean {
  return typeof window !== "undefined" && typeof window.PublicKeyCredential === "function";
}
