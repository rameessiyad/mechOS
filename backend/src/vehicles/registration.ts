/** "kl-07 ab 1234" and "KL07AB1234" are the same plate. */
export const normalizeRegistration = (value: string): string =>
  value.toUpperCase().replace(/[^A-Z0-9]/g, '');

export const displayRegistration = (value: string): string =>
  value.trim().replace(/\s+/g, ' ').toUpperCase();
