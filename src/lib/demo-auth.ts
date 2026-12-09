export const DEMO_CREDENTIALS = {
  username: "demo",
  password: "ezio2026",
} as const;

export type DemoAccount = {
  username: string;
  email: string;
  password: string;
};

export type AuthResult =
  { ok: true; username: string; email: string } | { ok: false; message: string };

export function authenticateDemo(
  username: string,
  password: string,
  accounts: DemoAccount[] = [],
): AuthResult {
  const normalizedUsername = username.trim().toLowerCase();

  if (normalizedUsername === DEMO_CREDENTIALS.username && password === DEMO_CREDENTIALS.password) {
    return { ok: true, username: DEMO_CREDENTIALS.username, email: "demo@eziocc.app" };
  }

  const account = accounts.find(
    (candidate) => candidate.username.toLowerCase() === normalizedUsername,
  );

  if (account && account.password === password) {
    return { ok: true, username: account.username, email: account.email };
  }

  return {
    ok: false,
    message: "That username and password don't match. Try the demo details below.",
  };
}

export function validateNewAccount(
  username: string,
  email: string,
  password: string,
  accounts: DemoAccount[] = [],
): AuthResult {
  const normalizedUsername = username.trim().toLowerCase();

  if (normalizedUsername.length < 3) {
    return { ok: false, message: "Choose a username with at least 3 characters." };
  }

  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return { ok: false, message: "Enter a valid email address." };
  }

  if (password.length < 6) {
    return { ok: false, message: "Your password needs at least 6 characters." };
  }

  const usernameTaken =
    normalizedUsername === DEMO_CREDENTIALS.username ||
    accounts.some((account) => account.username.toLowerCase() === normalizedUsername);

  if (usernameTaken) {
    return { ok: false, message: "That username is already being used in this demo." };
  }

  return { ok: true, username: username.trim(), email: email.trim() };
}
