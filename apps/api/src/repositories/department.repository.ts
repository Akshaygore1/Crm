import { Pool } from "pg";

export interface DepartmentEntity {
  id: string;
  name: string;
  description: string | null;
  head_doctor_id: string | null;
  head_doctor_name: string | null;
  color: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export class DepartmentRepository {
  constructor(private db: Pool) {}

  async create(data: {
    name: string;
    description?: string;
    headDoctorId?: string;
    color?: string;
  }): Promise<DepartmentEntity> {
    const query = `
      INSERT INTO departments (name, description, head_doctor_id, color)
      VALUES ($1, $2, $3, $4)
      RETURNING *
    `;
    const { rows } = await this.db.query(query, [
      data.name,
      data.description || null,
      data.headDoctorId || null,
      data.color || "#3b82f6",
    ]);
    return rows[0];
  }

  async findById(id: string): Promise<DepartmentEntity | null> {
    const query = `
      SELECT d.*, u.name as head_doctor_name
      FROM departments d
      LEFT JOIN users u ON d.head_doctor_id = u.id
      WHERE d.id = $1
    `;
    const { rows } = await this.db.query(query, [id]);
    return rows[0] || null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    isActive?: boolean
  ): Promise<{ departments: DepartmentEntity[]; total: number }> {
    let query = `
      SELECT d.*, u.name as head_doctor_name
      FROM departments d
      LEFT JOIN users u ON d.head_doctor_id = u.id
      WHERE 1=1
    `;
    let countQuery = "SELECT COUNT(*) FROM departments WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (isActive !== undefined) {
      query += ` AND d.is_active = $${paramIndex}`;
      countQuery += ` AND is_active = $${paramIndex}`;
      params.push(isActive);
      paramIndex++;
    }

    const offset = (page - 1) * limit;
    query += ` ORDER BY d.name ASC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const [deptResult, countResult] = await Promise.all([
      this.db.query(query, params),
      this.db.query(countQuery, params.slice(0, -2)),
    ]);

    return {
      departments: deptResult.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async findAllActive(): Promise<DepartmentEntity[]> {
    const query = `
      SELECT d.*, u.name as head_doctor_name
      FROM departments d
      LEFT JOIN users u ON d.head_doctor_id = u.id
      WHERE d.is_active = true
      ORDER BY d.name ASC
    `;
    const { rows } = await this.db.query(query);
    return rows;
  }

  async update(
    id: string,
    updates: {
      name?: string;
      description?: string;
      headDoctorId?: string;
      color?: string;
      isActive?: boolean;
    }
  ): Promise<DepartmentEntity | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.description !== undefined) {
      fields.push(`description = $${paramIndex++}`);
      values.push(updates.description);
    }
    if (updates.headDoctorId !== undefined) {
      fields.push(`head_doctor_id = $${paramIndex++}`);
      values.push(updates.headDoctorId);
    }
    if (updates.color !== undefined) {
      fields.push(`color = $${paramIndex++}`);
      values.push(updates.color);
    }
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${paramIndex++}`);
      values.push(updates.isActive);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE departments 
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0] || null;
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      "DELETE FROM departments WHERE id = $1",
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}
