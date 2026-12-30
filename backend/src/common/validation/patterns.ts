// Keep in step with frontend/src/lib/validation.ts
export const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{6,18}$/;
export const PINCODE_PATTERN = /^[1-9][0-9]{5}$/;
export const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
/** Applied after spaces, hyphens and brackets have been stripped. */
export const PHONE_DIGITS_PATTERN = /^\+?[0-9]{7,15}$/;
export const PASSWORD_PATTERN = /^(?=.*[A-Za-z])(?=.*[0-9]).+$/;
export const PASSWORD_MIN = 10;
export const PASSWORD_MAX = 128;
