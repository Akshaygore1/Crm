// Patient types
export type Gender = "male" | "female" | "other";
export type MaritalStatus =
  | "single"
  | "married"
  | "divorced"
  | "widowed"
  | "other";
export type ContactMethod = "phone" | "email" | "sms" | "whatsapp";

export interface Patient {
  id: string;
  name: string;
  email?: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  address?: string;
  bloodGroup?: string;
  allergies?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;

  // Extended fields for hospital CRM
  medicalRecordNumber?: string;
  insuranceProvider?: string;
  insuranceId?: string;
  insuranceGroupNumber?: string;
  occupation?: string;
  maritalStatus?: MaritalStatus;
  preferredLanguage?: string;
  preferredContactMethod?: ContactMethod;
  notes?: string;
  isActive: boolean;

  createdBy?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreatePatientDTO {
  name: string;
  email?: string;
  phone: string;
  dateOfBirth: string;
  gender: Gender;
  address?: string;
  bloodGroup?: string;
  allergies?: string;
  emergencyContactName: string;
  emergencyContactPhone: string;

  // Extended fields
  medicalRecordNumber?: string;
  insuranceProvider?: string;
  insuranceId?: string;
  insuranceGroupNumber?: string;
  occupation?: string;
  maritalStatus?: MaritalStatus;
  preferredLanguage?: string;
  preferredContactMethod?: ContactMethod;
  notes?: string;
}

export interface UpdatePatientDTO {
  name?: string;
  email?: string;
  phone?: string;
  dateOfBirth?: string;
  gender?: Gender;
  address?: string;
  bloodGroup?: string;
  allergies?: string;
  emergencyContactName?: string;
  emergencyContactPhone?: string;

  // Extended fields
  medicalRecordNumber?: string;
  insuranceProvider?: string;
  insuranceId?: string;
  insuranceGroupNumber?: string;
  occupation?: string;
  maritalStatus?: MaritalStatus;
  preferredLanguage?: string;
  preferredContactMethod?: ContactMethod;
  notes?: string;
  isActive?: boolean;
}

export interface PatientListQuery {
  page?: number;
  limit?: number;
  search?: string;
  isActive?: boolean;
  hasInsurance?: boolean;
}

// Patient with related data for detail views
export interface PatientWithDetails extends Patient {
  appointmentCount?: number;
  treatmentCount?: number;
  outstandingBalance?: number;
  lastVisit?: string;
  nextAppointment?: string;
}
