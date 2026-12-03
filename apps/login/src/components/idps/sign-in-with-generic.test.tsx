import { afterEach, describe, expect, test } from "vitest";

import { DEFAULT_LAYOUT_OPTIONS } from "@/lib/layout-options";
import { cleanup, render, screen } from "@testing-library/react";
import { LayoutOptionsProvider } from "../layout-options-provider";
import { SignInWithGeneric } from "./sign-in-with-generic";

afterEach(cleanup);

function renderButton(name: string, idpIcons: boolean) {
  return render(
    <LayoutOptionsProvider options={{ ...DEFAULT_LAYOUT_OPTIONS, idpIcons }}>
      <form>
        <SignInWithGeneric name={name} />
      </form>
    </LayoutOptionsProvider>,
  );
}

describe("<SignInWithGeneric />", () => {
  test("shows only the name by default", () => {
    const { container } = renderButton("Facebook", false);
    expect(screen.getByText("Facebook")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });

  test("shows the logo of a known provider when icons are on", () => {
    const { container } = renderButton("Facebook", true);
    expect(screen.getByText("Facebook")).toBeInTheDocument();
    expect(container.querySelector("svg")).not.toBeNull();
  });

  test("shows no logo for an unknown provider", () => {
    const { container } = renderButton("Acme SSO", true);
    expect(screen.getByText("Acme SSO")).toBeInTheDocument();
    expect(container.querySelector("svg")).toBeNull();
  });
});
