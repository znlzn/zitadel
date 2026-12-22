// Stable codes the register server action returns next to its translated `error` text, so the UI
// can branch on the code and never on the wording.

/** The e-mail address already belongs to an account. */
export const REGISTER_ERROR_ALREADY_EXISTS = "ALREADY_EXISTS";

export type RegisterErrorCode = typeof REGISTER_ERROR_ALREADY_EXISTS;
