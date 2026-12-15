import { describe, expect, it, vi } from "vitest";
import { getClinicById } from "@/modules/clinics/clinic.service";
import { clinicA } from "@/test/fixtures/clinics";
import { GET } from "./route";

vi.mock("@/modules/clinics/clinic.service", () => ({
  getClinicById: vi.fn(),
}));

function requestClinic(id: string) {
  const request = new Request(`http://localhost/api/clinics/${id}`);
  return GET(request, { params: Promise.resolve({ id }) });
}

describe("GET /api/clinics/[id]", () => {
  it("passes the ID to the service and returns one JSON object", async () => {
    vi.mocked(getClinicById).mockResolvedValueOnce(clinicA);

    const response = await requestClinic(clinicA.id);

    expect(getClinicById).toHaveBeenCalledExactlyOnceWith(clinicA.id);
    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(await response.json()).toStrictEqual(clinicA);
  });

  it("rejects a malformed UUID before calling the service", async () => {
    const response = await requestClinic("abc");

    expect(response.status).toBe(400);
    expect(await response.json()).toStrictEqual({ error: "Invalid clinic ID" });
    expect(getClinicById).not.toHaveBeenCalled();
  });

  it("returns 404 when a valid ID has no match", async () => {
    const missingId = "00000000-0000-4000-8000-000000000004";
    vi.mocked(getClinicById).mockResolvedValueOnce(null);

    const response = await requestClinic(missingId);

    expect(getClinicById).toHaveBeenCalledExactlyOnceWith(missingId);
    expect(response.status).toBe(404);
    expect(await response.json()).toStrictEqual({ error: "Clinic not found" });
  });

  it("logs a service failure and returns a generic 500", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const failure = new Error("Database unavailable");
    vi.mocked(getClinicById).mockRejectedValueOnce(failure);

    const response = await requestClinic(clinicA.id);

    expect(response.status).toBe(500);
    expect(await response.json()).toStrictEqual({ error: "Failed to fetch clinic" });
    expect(log).toHaveBeenCalledWith("GET /api/clinics/[id] failed", failure);
  });
});
