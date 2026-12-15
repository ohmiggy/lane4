import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
});

it("handles an idle connection failure without logging the attached client", async () => {
  // Constructing a Pool opens no connections. This test never checks out a client.
  vi.stubEnv("DATABASE_URL", "postgresql://localhost/unused");
  const { pool } = await import("./index");
  const log = vi.spyOn(console, "error").mockImplementation(() => {});
  const failure = Object.assign(new Error("Connection expired"), { client: {} });

  try {
    expect(() => pool.emit("error", failure)).not.toThrow();
    expect(log).toHaveBeenCalledWith("Idle PostgreSQL connection failed", failure.message);
  } finally {
    await pool.end();
  }
});
