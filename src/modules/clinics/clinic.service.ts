import { eq } from "drizzle-orm";
import { clinics } from "@/db/schema";
import type {
  Clinic,
  GetClinicByIdResponse,
  GetClinicsResponse,
} from "./clinic.types";

// Next loads route modules at build time, before runtime credentials are available.
const loadDatabase = () => import("@/db");

const clinicColumns = {
  id: clinics.id,
  name: clinics.name,
  location: clinics.location,
  starts_at: clinics.starts_at,
  ends_at: clinics.ends_at,
  capacity: clinics.capacity,
};

type ClinicRow = Pick<typeof clinics.$inferSelect, keyof typeof clinicColumns>;

function toClinic(row: ClinicRow): Clinic {
  return {
    ...row,
    starts_at: row.starts_at.toISOString(),
    ends_at: row.ends_at.toISOString(),
  };
}

export async function getAllClinics(): Promise<GetClinicsResponse> {
  const { db } = await loadDatabase();
  const rows = await db
    .select(clinicColumns)
    .from(clinics)
    .orderBy(clinics.starts_at, clinics.id);

  return rows.map(toClinic);
}

export async function getClinicById(
  id: string,
): Promise<GetClinicByIdResponse | null> {
  const { db } = await loadDatabase();
  const [row] = await db
    .select(clinicColumns)
    .from(clinics)
    .where(eq(clinics.id, id))
    .limit(1);

  return row ? toClinic(row) : null;
}
