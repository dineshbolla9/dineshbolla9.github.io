export type ContactFields = { name: string; email: string; org: string; message: string; website: string };
export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const MIN_FILL_MS = 2500;

export function validateContact(f: ContactFields): ContactErrors {
  const e: ContactErrors = {};
  if (f.name.trim().length < 2) e.name = "Please enter your name.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.trim())) e.email = "Please enter a valid email address.";
  if (f.message.trim().length < 20) e.message = "Please write at least 20 characters.";
  if (f.message.length > 4000) e.message = "Please keep it under 4,000 characters.";
  return e;
}

/** Honeypot filled, or the form was submitted faster than a person could fill it. */
export function isSpam(f: Pick<ContactFields, "website">, elapsedMs: number): boolean {
  return f.website.length > 0 || elapsedMs < MIN_FILL_MS;
}
