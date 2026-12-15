import { describe, expect, it, vi } from "vitest";
import { getAllClinics } from "@/modules/clinics/clinic.service";
import { clinicA, clinicB } from "@/test/fixtures/clinics";
import { GET } from "./route";

vi.mock("@/modules/clinics/clinic.service", () => ({
  getAllClinics: vi.fn(),
}));

describe("GET /api/clinics", () => {
  it("returns the clinic list in service order as JSON", async () => {
    vi.mocked(getAllClinics).mockResolvedValueOnce([clinicA, clinicB]);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toStrictEqual([clinicA, clinicB]);
  });

  it("returns 200 with an empty array for an empty catalog", async () => {
    vi.mocked(getAllClinics).mockResolvedValueOnce([]);

    const response = await GET();

    expect(response.status).toBe(200);
    expect(await response.json()).toStrictEqual([]);
  });

  it("logs a service failure and returns a generic 500", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("Database unavailable");
    vi.mocked(getAllClinics).mockRejectedValueOnce(failure);

    const response = await GET();

    expect(response.status).toBe(500);
    expect(await response.json()).toStrictEqual({ error: "Failed to fetch clinics" });
    expect(log).toHaveBeenCalledWith("GET /api/clinics failed", failure);
  });
});
