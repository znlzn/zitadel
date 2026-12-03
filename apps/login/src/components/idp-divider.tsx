import { Translated } from "./translated";

/** Separates the identity provider buttons from the form when they are shown above it. */
export function IdpDivider() {
  return (
    <div className="flex w-full flex-row items-center gap-4 py-4 text-sm" data-testid="idp-divider">
      <span className="border-divider-light dark:border-divider-dark flex-1 border-t" />
      <span className="ztdl-p">
        <Translated i18nKey="or" namespace="idp" />
      </span>
      <span className="border-divider-light dark:border-divider-dark flex-1 border-t" />
    </div>
  );
}
