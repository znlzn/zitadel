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
  /**
   * LOGIN_LAYOUT_START_PAGE: "register" sends a visitor with no session, no known account, no
   * login_hint and no prompt to registration first; sign-in stays one link away.
   */
  startPage: StartPage;
  /** LOGIN_HOME_URL: the logo links here (an http(s) address); empty means the logo is not a link. */
  homeUrl: string;
  /**
   * LOGIN_HOME_DEFAULT_LOCALE: the language the home site serves without a language prefix in its
   * path. Every other language gets "/<locale>" appended to LOGIN_HOME_URL.
   */
  homeDefaultLocale: string;
}

export type StartPage = "loginname" | "register";

export const DEFAULT_LAYOUT_OPTIONS: LayoutOptions = {
  idpPosition: "bottom",
  registerButton: false,
  registerSignInLink: false,
  idpIcons: false,
  compact: false,
  startPage: "loginname",
  homeUrl: "",
  homeDefaultLocale: "",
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
    startPage: env.LOGIN_LAYOUT_START_PAGE === "register" ? "register" : "loginname",
    // anything but http(s) (for example "javascript:") is dropped, the logo then stays a plain image
    homeUrl: /^https?:\/\//i.test(env.LOGIN_HOME_URL ?? "") ? (env.LOGIN_HOME_URL as string).replace(/\/+$/, "") : "",
    homeDefaultLocale: env.LOGIN_HOME_DEFAULT_LOCALE ?? "",
  };
}

/** The address the logo links to for the given language, or undefined when no home URL is set. */
export function buildHomeHref(options: Pick<LayoutOptions, "homeUrl" | "homeDefaultLocale">, locale: string) {
  if (!options.homeUrl) {
    return undefined;
  }
  return locale && locale !== options.homeDefaultLocale ? `${options.homeUrl}/${locale}` : options.homeUrl;
}
