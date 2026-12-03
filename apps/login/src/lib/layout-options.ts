// Optional layout changes for the login pages, read at runtime on the server. Without any of
// these variables the pages look exactly like upstream.

export type IdpPosition = "top" | "bottom";

export interface LayoutOptions {
  /** LOGIN_LAYOUT_IDP_POSITION: "top" puts the identity provider buttons above the form. */
  idpPosition: IdpPosition;
  /** LOGIN_LAYOUT_REGISTER_BUTTON: show registration as a button on the login page, not a text link. */
  registerButton: boolean;
  /** LOGIN_LAYOUT_REGISTER_SIGNIN_LINK: link from the registration page back to the login page. */
  registerSignInLink: boolean;
  /** LOGIN_LAYOUT_IDP_ICONS: show a logo on generic OAuth/OIDC buttons whose name matches a known provider. */
  idpIcons: boolean;
  /** LOGIN_LAYOUT_COMPACT: a smaller logo and less empty space, for short screens. */
  compact: boolean;
}

export const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  idpPosition: "bottom",
  registerButton: false,
  registerSignInLink: false,
  idpIcons: false,
  compact: false,
};

function isTrue(value: string | undefined): boolean {
  return value === "true" || value === "1";
}

export function getLayoutOptions(env: Record<string, string | undefined> = process.env): LayoutOptions {
  return {
    idpPosition: env.LOGIN_LAYOUT_IDP_POSITION === "top" ? "top" : "bottom",
    registerButton: isTrue(env.LOGIN_LAYOUT_REGISTER_BUTTON),
    registerSignInLink: isTrue(env.LOGIN_LAYOUT_REGISTER_SIGNIN_LINK),
    idpIcons: isTrue(env.LOGIN_LAYOUT_IDP_ICONS),
    compact: isTrue(env.LOGIN_LAYOUT_COMPACT),
  };
}
