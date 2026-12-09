export type SessionUser = {
  username: string;
  email: string;
  displayName: string;
};

export type SavedProfiles = Record<string, Pick<SessionUser, "email" | "displayName">>;

export function resolveSessionUser(
  username: string,
  email: string,
  savedProfiles: SavedProfiles,
): SessionUser {
  const saved = savedProfiles[username.trim().toLowerCase()];
  return {
    username,
    email: saved?.email ?? email,
    displayName: saved?.displayName ?? (username === "demo" ? "Ezio" : username),
  };
}
