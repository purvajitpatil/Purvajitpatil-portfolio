export type ContactFields = { name: string; email: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactFields, string>>;

export const limits = { name: 100, email: 200, message: 4000 } as const;

/** Used by the form and again by the server. */
export function validateContact(input: ContactFields): ContactErrors {
  const errors: ContactErrors = {};
  if (!input.name) errors.name = "Enter your name.";
  else if (input.name.length > limits.name) errors.name = `Use at most ${limits.name} characters.`;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.email) || input.email.length > limits.email) errors.email = "Enter an email address such as name@example.com.";
  if (input.message.length < 10) errors.message = "Write at least 10 characters.";
  else if (input.message.length > limits.message) errors.message = `Use at most ${limits.message} characters.`;
  return errors;
}
