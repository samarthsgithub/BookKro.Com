// Mirrors the server's registerSchema (server/src/modules/auth/auth.validation.ts) so users see the
// rules up front. The server remains the authority.
export const PASSWORD_RULES = [
  { label: 'At least 8 characters', test: (password: string) => password.length >= 8 },
  { label: 'A lowercase letter', test: (password: string) => /[a-z]/.test(password) },
  { label: 'An uppercase letter', test: (password: string) => /[A-Z]/.test(password) },
  { label: 'A number', test: (password: string) => /[0-9]/.test(password) },
  { label: 'A symbol', test: (password: string) => /[^a-zA-Z0-9]/.test(password) },
] as const;

export function meetsAllPasswordRules(password: string): boolean {
  return PASSWORD_RULES.every((rule) => rule.test(password));
}
