"use client";

import { useLayoutOptions } from "./layout-options-provider";
import { Translated } from "./translated";

/** Separates the identity provider buttons from the form when they are shown above it. */
export function IdpDivider() {
  const { compact } = useLayoutOptions();
  return (
    <div
      className={`flex w-full flex-row items-center gap-4 text-sm ${compact ? "py-2" : "py-4"}`}
      data-testid="idp-divider"
    >
      <span className="border-divider-light dark:border-divider-dark flex-1 border-t" />
      <span className="ztdl-p">
        <Translated i18nKey="or" namespace="idp" />
      </span>
      <span className="border-divider-light dark:border-divider-dark flex-1 border-t" />
    </div>
  );
}
