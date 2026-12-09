import { describe, expect, it } from "vitest";

import { authenticateDemo, DEMO_CREDENTIALS, validateNewAccount } from "./demo-auth";

describe("demo authentication", () => {
  it("accepts the displayed demo username and password", () => {
    const result = authenticateDemo(DEMO_CREDENTIALS.username, DEMO_CREDENTIALS.password);
    expect(result).toEqual({ ok: true, username: "demo", email: "demo@eziocc.app" });
  });

  it("rejects an incorrect demo password", () => {
    const result = authenticateDemo("demo", "wrong-password");
    expect(result.ok).toBe(false);
  });

  it("accepts a newly created account on a later sign in", () => {
    const account = { username: "nova", email: "nova@example.com", password: "space123" };
    expect(authenticateDemo("nova", "space123", [account])).toEqual({
      ok: true,
      username: "nova",
      email: "nova@example.com",
    });
  });

  it("does not allow a new account to replace the demo account", () => {
    const result = validateNewAccount("demo", "other@example.com", "different-password");
    expect(result).toEqual({
      ok: false,
      message: "That username is already being used in this demo.",
    });
  });
});
