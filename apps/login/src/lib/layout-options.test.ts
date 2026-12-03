import { describe, expect, test } from "vitest";
import { DEFAULT_LAYOUT_OPTIONS, getLayoutOptions } from "./layout-options";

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
      }),
    ).toEqual({ idpPosition: "top", registerButton: true, registerSignInLink: true, idpIcons: true, compact: true });
  });

  test("falls back to the default for unknown values", () => {
    expect(getLayoutOptions({ LOGIN_LAYOUT_IDP_POSITION: "left", LOGIN_LAYOUT_COMPACT: "yes" })).toEqual(
      DEFAULT_LAYOUT_OPTIONS,
    );
  });
});
