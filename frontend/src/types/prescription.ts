// Prescription types

export interface PrescriptionMedicine {
  id: string;
  prescriptionId: string;
  medicineId?: string;
  medicineName: string;
  dosage: string;
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
  night: boolean;
  beforeFood: boolean;
  durationDays: number;
  instructions?: string;
  createdAt: string;
}

export interface Prescription {
  id: string;
  prescriptionNumber: string;
  patientId: string;
  doctorId: string;
  treatmentId?: string;
  treatmentName: string;
  diagnosis?: string;
  prescriptionDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

// Extended prescription with related data
export interface PrescriptionWithDetails extends Prescription {
  patientName?: string;
  patientAge?: number;
  patientGender?: string;
  patientPhone?: string;
  doctorName?: string;
  doctorSpecialization?: string;
  doctorRegistrationNumber?: string;
  medicines: PrescriptionMedicine[];
}

export interface CreatePrescriptionMedicineDTO {
  medicineId?: string;
  medicineName: string;
  dosage: string;
  morning?: boolean;
  afternoon?: boolean;
  evening?: boolean;
  night?: boolean;
  beforeFood?: boolean;
  durationDays?: number;
  instructions?: string;
}

export interface CreatePrescriptionDTO {
  patientId: string;
  treatmentId?: string;
  treatmentName: string;
  diagnosis?: string;
  prescriptionDate?: string;
  notes?: string;
  medicines: CreatePrescriptionMedicineDTO[];
}

export interface UpdatePrescriptionDTO {
  treatmentId?: string;
  treatmentName?: string;
  diagnosis?: string;
  prescriptionDate?: string;
  notes?: string;
  medicines?: CreatePrescriptionMedicineDTO[];
}

export interface PrescriptionListQuery {
  page?: number;
  limit?: number;
  patientId?: string;
  doctorId?: string;
  startDate?: string;
  endDate?: string;
}
