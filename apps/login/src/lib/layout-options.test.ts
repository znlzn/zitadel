import { describe, expect, test } from "vitest";
import { buildHomeHref, DEFAULT_LAYOUT_OPTIONS, getLayoutOptions } from "./layout-options";

describe("buildHomeHref", () => {
  const options = { homeUrl: "https://example.com", homeDefaultLocale: "pl" };

  test("has no link without a home URL", () => {
    expect(buildHomeHref({ homeUrl: "", homeDefaultLocale: "pl" }, "pl")).toBeUndefined();
  });

  test("uses the bare address for the default language and a prefix for the others", () => {
    expect(buildHomeHref(options, "pl")).toBe("https://example.com");
    expect(buildHomeHref(options, "de")).toBe("https://example.com/de");
  });
});

describe("getLayoutOptions", () => {
  test("keeps the upstream layout when nothing is set", () => {
    expect(getLayoutOptions({})).toEqual(DEFAULT_LAYOUT_OPTIONS);
  });

  test("reads every option", () => {
    expect(
      getLayoutOptions({
        LOGIN_LAYOUT_IDP_POSITION: "top",
        LOGIN_LAYOUT_REGISTER_BUTTON: "true",
        LOGIN_LAYOUT_REGISTER_SIGNIN_LINK: "1",
        LOGIN_LAYOUT_IDP_ICONS: "true",
        LOGIN_LAYOUT_COMPACT: "true",
        LOGIN_LAYOUT_START_PAGE: "register",
        LOGIN_HOME_URL: "https://example.com/",
        LOGIN_HOME_DEFAULT_LOCALE: "pl",
      }),
    ).toEqual({
      idpPosition: "top",
      registerButton: true,
      registerSignInLink: true,
      idpIcons: true,
      compact: true,
      startPage: "register",
      homeUrl: "https://example.com",
      homeDefaultLocale: "pl",
    });
  });

  test("ignores a home URL that is not http(s)", () => {
    expect(getLayoutOptions({ LOGIN_HOME_URL: "javascript:alert(1)" }).homeUrl).toBe("");
  });

  test("falls back to the default for unknown values", () => {
    expect(
      getLayoutOptions({
        LOGIN_LAYOUT_IDP_POSITION: "left",
        LOGIN_LAYOUT_COMPACT: "yes",
        LOGIN_LAYOUT_START_PAGE: "welcome",
      }),
    ).toEqual(DEFAULT_LAYOUT_OPTIONS);
  });
});
