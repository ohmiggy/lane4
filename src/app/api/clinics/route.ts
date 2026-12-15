import { io } from "next/cache";
import { getAllClinics } from "@/modules/clinics/clinic.service";
import type { ApiErrorResponse } from "@/modules/clinics/clinic.types";

export async function GET() {
  // Skip the database read when Next probes this route for prerendering.
  await io();

  try {
    const clinics = await getAllClinics();
    return Response.json(clinics);
  } catch (error) {
    console.error("GET /api/clinics failed", error);
    const body: ApiErrorResponse = { error: "Failed to fetch clinics" };
    return Response.json(body, { status: 500 });
  }
}
