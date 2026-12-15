export type Clinic = {
  id: string;
  name: string;
  location: string;
  starts_at: string;
  ends_at: string;
  capacity: number;
};

export type GetClinicsResponse = Clinic[];

export type GetClinicByIdResponse = Clinic;

export type ApiErrorResponse = {
  error: string;
};
