import type { RemoteCallback } from "drizzle-orm/pg-proxy";
import { describe, expect, it, vi } from "vitest";
import { clinicA, clinicB } from "@/test/fixtures/clinics";
import { getAllClinics, getClinicById } from "./clinic.service";

// Let Drizzle build SQL and decode rows, but send queries to a spy instead of PostgreSQL.
const query = vi.hoisted(() => vi.fn<RemoteCallback>());

vi.mock("@/db", async () => {
  const { drizzle } = await import("drizzle-orm/pg-proxy");
  return { db: drizzle(query) };
});

// The proxy returns values in SELECT order. A's input uses a UTC offset on purpose.
const rowA = [
  clinicA.id, "Butterfly", "North Pool",
  "2027-03-07T10:00:00-08:00", "2027-03-07T11:30:00-08:00", 12,
];
const rowB = [
  clinicB.id, "Freestyle", "South Pool",
  "2027-03-07T18:00:00Z", "2027-03-07T20:00:00Z", 16,
];

describe("getAllClinics", () => {
  it("requests start time and ID ordering and maps each row to the public contract", async () => {
    query.mockResolvedValueOnce({ rows: [rowA, rowB] });

    const clinics = await getAllClinics();

    expect(clinics).toStrictEqual([clinicA, clinicB]);
    expect(query).toHaveBeenCalledTimes(1);
    const [sql] = query.mock.calls[0];
    expect(sql).toContain('order by "clinics"."starts_at", "clinics"."id"');
  });

  it("returns an empty array when there are no rows", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    await expect(getAllClinics()).resolves.toStrictEqual([]);
  });

  it("propagates a query failure instead of returning an empty list", async () => {
    const failure = new Error("Database unavailable");
    query.mockRejectedValueOnce(failure);

    await expect(getAllClinics()).rejects.toMatchObject({ cause: failure });
  });
});

describe("getClinicById", () => {
  it("binds the requested ID and returns one mapped object", async () => {
    query.mockResolvedValueOnce({ rows: [rowB] });

    const clinic = await getClinicById(clinicB.id);

    expect(clinic).toStrictEqual(clinicB);
    expect(query).toHaveBeenCalledTimes(1);
    const [sql, params] = query.mock.calls[0];
    expect(sql).toContain('where "clinics"."id" = $1 limit $2');
    expect(params).toStrictEqual([clinicB.id, 1]);
  });

  it("returns null when the ID has no match", async () => {
    query.mockResolvedValueOnce({ rows: [] });

    await expect(getClinicById(clinicA.id)).resolves.toBeNull();
  });

  it("propagates a query failure instead of reporting a missing clinic", async () => {
    const failure = new Error("Database unavailable");
    query.mockRejectedValueOnce(failure);

    await expect(getClinicById(clinicA.id)).rejects.toMatchObject({ cause: failure });
  });
});
