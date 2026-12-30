import { Transform } from 'class-transformer';

export const Trim = () =>
  Transform(({ value }: { value: unknown }) => (typeof value === 'string' ? value.trim() : value));

export const NormalizeEmail = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

/** Upper-cases, and turns an empty string into null so an optional field can be cleared. */
export const OptionalUpperCase = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toUpperCase() || null : value,
  );

/** Trims; an empty string becomes null so that optional fields can be cleared. */
export const OptionalText = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() || null : value,
  );

export const stripPhoneFormatting = (value: string): string => value.replace(/[\s\-().]/g, '');

export const NormalizePhone = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? stripPhoneFormatting(value) || null : value,
  );
