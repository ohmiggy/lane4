import type { Clinic } from "@/modules/clinics/clinic.types";

export const clinicA: Clinic = {
  id: "00000000-0000-4000-8000-000000000002",
  name: "Butterfly",
  location: "North Pool",
  starts_at: "2027-03-07T18:00:00.000Z",
  ends_at: "2027-03-07T19:30:00.000Z",
  capacity: 12,
};

export const clinicB: Clinic = {
  id: "00000000-0000-4000-8000-000000000003",
  name: "Freestyle",
  location: "South Pool",
  starts_at: "2027-03-07T18:00:00.000Z",
  ends_at: "2027-03-07T20:00:00.000Z",
  capacity: 16,
};
