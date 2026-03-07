// Medicine types

export type MedicineForm =
  | "tablet"
  | "capsule"
  | "syrup"
  | "injection"
  | "cream"
  | "gel"
  | "drops"
  | "inhaler"
  | "powder"
  | "solution"
  | "suspension"
  | "ointment";

export interface Medicine {
  id: string;
  name: string;
  genericName?: string;
  category?: string;
  form: MedicineForm;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateMedicineDTO {
  name: string;
  genericName?: string;
  category?: string;
  form?: MedicineForm;
}

export interface UpdateMedicineDTO {
  name?: string;
  genericName?: string;
  category?: string;
  form?: MedicineForm;
  isActive?: boolean;
}

export interface MedicineListQuery {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  form?: MedicineForm;
  isActive?: boolean;
}
