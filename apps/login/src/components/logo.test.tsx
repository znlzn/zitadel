import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, test } from "vitest";
import { Logo } from "./logo";

describe("Logo", () => {
  afterEach(cleanup);

  test("is a link to the home page when an address is given", () => {
    const { getByTestId } = render(<Logo lightSrc="/light.svg" darkSrc="/dark.svg" href="https://example.com/de" />);

    expect(getByTestId("logo-link")).toHaveAttribute("href", "https://example.com/de");
  });

  test("is a plain image without an address", () => {
    const { queryByTestId, container } = render(<Logo lightSrc="/light.svg" darkSrc="/dark.svg" />);

    expect(queryByTestId("logo-link")).not.toBeInTheDocument();
    expect(container.querySelectorAll("img")).toHaveLength(2);
  });
});
