"use client";

import { forwardRef } from "react";
import { useLayoutOptions } from "../layout-options-provider";
import { BaseButton, SignInWithIdentityProviderProps } from "./base-button";
import { genericIdpIcon } from "./generic-idp-icon";

export const SignInWithGeneric = forwardRef<HTMLButtonElement, SignInWithIdentityProviderProps>(
  function SignInWithGeneric(props, ref) {
    const { children, name = "", className = "h-[50px]", ...restProps } = props;
    const { idpIcons } = useLayoutOptions();
    const icon = idpIcons ? genericIdpIcon(name) : undefined;
    if (icon && !children) {
      return (
        <BaseButton {...restProps} ref={ref}>
          <div className="flex h-12 w-12 items-center justify-center">{icon}</div>
          <span className="ml-4">{name}</span>
        </BaseButton>
      );
    }
    return (
      <BaseButton {...restProps} ref={ref} className={className}>
        {children ? children : <span className="w-full text-center">{name}</span>}
      </BaseButton>
    );
  },
);
