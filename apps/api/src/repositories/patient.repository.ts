import { Pool } from "pg";
import type { CreatePatientDTO, UpdatePatientDTO } from "@repo/types";

export interface PatientEntity {
  id: string;
  name: string;
  email?: string;
  phone: string;
  date_of_birth: Date;
  gender: string;
  address?: string;
  blood_group?: string;
  allergies?: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  // Extended fields
  medical_record_number?: string;
  insurance_provider?: string;
  insurance_id?: string;
  insurance_group_number?: string;
  occupation?: string;
  marital_status?: string;
  preferred_language?: string;
  preferred_contact_method?: string;
  notes?: string;
  is_active: boolean;
  created_by: string;
  created_at: Date;
  updated_at: Date;
}

export class PatientRepository {
  constructor(private db: Pool) {}

  async create(
    patientData: CreatePatientDTO,
    createdBy: string
  ): Promise<PatientEntity> {
    const query = `
      INSERT INTO patients (
        name, email, phone, date_of_birth, gender, address,
        blood_group, allergies, emergency_contact_name,
        emergency_contact_phone, medical_record_number, insurance_provider,
        insurance_id, insurance_group_number, occupation, marital_status,
        preferred_language, preferred_contact_method, notes, created_by
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20)
      RETURNING *
    `;
    const { rows } = await this.db.query(query, [
      patientData.name,
      patientData.email || null,
      patientData.phone,
      patientData.dateOfBirth,
      patientData.gender,
      patientData.address || null,
      patientData.bloodGroup || null,
      patientData.allergies || null,
      patientData.emergencyContactName,
      patientData.emergencyContactPhone,
      patientData.medicalRecordNumber || null,
      patientData.insuranceProvider || null,
      patientData.insuranceId || null,
      patientData.insuranceGroupNumber || null,
      patientData.occupation || null,
      patientData.maritalStatus || null,
      patientData.preferredLanguage || null,
      patientData.preferredContactMethod || null,
      patientData.notes || null,
      createdBy,
    ]);
    return rows[0];
  }

  async findById(id: string): Promise<PatientEntity | null> {
    const query = "SELECT * FROM patients WHERE id = $1";
    const { rows } = await this.db.query(query, [id]);
    return rows[0] || null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string
  ): Promise<{ patients: PatientEntity[]; total: number }> {
    const offset = (page - 1) * limit;

    let query = "SELECT * FROM patients";
    let countQuery = "SELECT COUNT(*) FROM patients";
    const params: any[] = [];

    if (search) {
      query += " WHERE name ILIKE $1 OR email ILIKE $1 OR phone ILIKE $1";
      countQuery += " WHERE name ILIKE $1 OR email ILIKE $1 OR phone ILIKE $1";
      params.push(`%${search}%`);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1} OFFSET $${params.length + 2}`;
    params.push(limit, offset);

    const [patientsResult, countResult] = await Promise.all([
      this.db.query(query, params),
      this.db.query(countQuery, search ? [`%${search}%`] : []),
    ]);

    return {
      patients: patientsResult.rows,
      total: parseInt(countResult.rows[0].count),
    };
  }

  async update(
    id: string,
    updates: UpdatePatientDTO
  ): Promise<PatientEntity | null> {
    const fields = Object.keys(updates);
    const values = Object.values(updates);

    if (fields.length === 0) return this.findById(id);

    const setClause = fields
      .map((field, idx) => {
        const snakeField = field.replace(/([A-Z])/g, "_$1").toLowerCase();
        return `${snakeField} = $${idx + 2}`;
      })
      .join(", ");

    const query = `
      UPDATE patients
      SET ${setClause}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING *
    `;

    const { rows } = await this.db.query(query, [id, ...values]);
    return rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM patients WHERE id = $1";
    const { rowCount } = await this.db.query(query, [id]);
    return (rowCount ?? 0) > 0;
  }
}
