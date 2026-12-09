import { describe, expect, it } from "vitest";

import { resolveSessionUser } from "./demo-profile";

describe("saved demo profiles", () => {
  it("restores the saved display name and email after a later sign in", () => {
    expect(
      resolveSessionUser("nova", "old@example.com", {
        nova: { displayName: "Nova Sky", email: "new@example.com" },
      }),
    ).toEqual({ username: "nova", displayName: "Nova Sky", email: "new@example.com" });
  });

  it("uses friendly defaults when no profile edit has been saved", () => {
    expect(resolveSessionUser("demo", "demo@eziocc.app", {})).toEqual({
      username: "demo",
      displayName: "Ezio",
      email: "demo@eziocc.app",
    });
  });
});
