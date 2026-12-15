import { z } from "zod";
import { getClinicById } from "@/modules/clinics/clinic.service";
import type { ApiErrorResponse } from "@/modules/clinics/clinic.types";

const clinicIdSchema = z.uuid();

export async function GET(
  _request: Request,
  { params }: RouteContext<"/api/clinics/[id]">,
) {
  try {
    const { id } = await params;
    const result = clinicIdSchema.safeParse(id);
    if (!result.success) {
      const body: ApiErrorResponse = { error: "Invalid clinic ID" };
      return Response.json(body, { status: 400 });
    }

    const clinic = await getClinicById(result.data);
    if (clinic === null) {
      const body: ApiErrorResponse = { error: "Clinic not found" };
      return Response.json(body, { status: 404 });
    }
    return Response.json(clinic);
  } catch (error) {
    console.error("GET /api/clinics/[id] failed", error);
    const body: ApiErrorResponse = { error: "Failed to fetch clinic" };
    return Response.json(body, { status: 500 });
  }
}
