import { Pool } from "pg";
import type { CreateUserDTO, UpdateUserDTO, UserRole } from "@repo/types";

export interface UserEntity {
  id: string;
  email: string;
  password: string;
  name: string;
  role: string;
  department_id: string | null;
  phone: string | null;
  specialization: string | null;
  permissions: Record<string, any> | null;
  is_active: boolean;
  last_login_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export class UserRepository {
  constructor(private db: Pool) {}

  async create(
    userData: CreateUserDTO & { password: string }
  ): Promise<UserEntity> {
    const query = `
      INSERT INTO users (email, password, name, role, department_id, phone, specialization)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING *
    `;
    const { rows } = await this.db.query(query, [
      userData.email,
      userData.password,
      userData.name,
      userData.role,
      userData.departmentId || null,
      userData.phone || null,
      userData.specialization || null,
    ]);
    return rows[0];
  }

  async findById(id: string): Promise<UserEntity | null> {
    const query = "SELECT * FROM users WHERE id = $1";
    const { rows } = await this.db.query(query, [id]);
    return rows[0] || null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const query = "SELECT * FROM users WHERE email = $1";
    const { rows } = await this.db.query(query, [email]);
    return rows[0] || null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: UserRole,
    departmentId?: string,
    isActive?: boolean
  ): Promise<{ users: UserEntity[]; total: number }> {
    let query = "SELECT * FROM users WHERE 1=1";
    let countQuery = "SELECT COUNT(*) FROM users WHERE 1=1";
    const params: any[] = [];
    let paramIndex = 1;

    if (search) {
      query += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
      countQuery += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      paramIndex++;
    }

    if (role) {
      query += ` AND role = $${paramIndex}`;
      countQuery += ` AND role = $${paramIndex}`;
      params.push(role);
      paramIndex++;
    }

    if (departmentId) {
      query += ` AND department_id = $${paramIndex}`;
      countQuery += ` AND department_id = $${paramIndex}`;
      params.push(departmentId);
      paramIndex++;
    }

    if (isActive !== undefined) {
      query += ` AND is_active = $${paramIndex}`;
      countQuery += ` AND is_active = $${paramIndex}`;
      params.push(isActive);
      paramIndex++;
    }

    const offset = (page - 1) * limit;
    query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(limit, offset);

    const [usersResult, countResult] = await Promise.all([
      this.db.query(query, params),
      this.db.query(countQuery, params.slice(0, -2)),
    ]);

    return {
      users: usersResult.rows,
      total: parseInt(countResult.rows[0].count, 10),
    };
  }

  async update(id: string, updates: UpdateUserDTO): Promise<UserEntity | null> {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(updates.name);
    }
    if (updates.role !== undefined) {
      fields.push(`role = $${paramIndex++}`);
      values.push(updates.role);
    }
    if (updates.departmentId !== undefined) {
      fields.push(`department_id = $${paramIndex++}`);
      values.push(updates.departmentId);
    }
    if (updates.phone !== undefined) {
      fields.push(`phone = $${paramIndex++}`);
      values.push(updates.phone);
    }
    if (updates.specialization !== undefined) {
      fields.push(`specialization = $${paramIndex++}`);
      values.push(updates.specialization);
    }
    if (updates.permissions !== undefined) {
      fields.push(`permissions = $${paramIndex++}`);
      values.push(JSON.stringify(updates.permissions));
    }
    if (updates.isActive !== undefined) {
      fields.push(`is_active = $${paramIndex++}`);
      values.push(updates.isActive);
    }

    if (fields.length === 0) return this.findById(id);

    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);

    const query = `
      UPDATE users 
      SET ${fields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING *
    `;

    const { rows } = await this.db.query(query, values);
    return rows[0] || null;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.db.query(
      "UPDATE users SET last_login_at = CURRENT_TIMESTAMP WHERE id = $1",
      [id]
    );
  }

  async delete(id: string): Promise<boolean> {
    const { rowCount } = await this.db.query(
      "DELETE FROM users WHERE id = $1",
      [id]
    );
    return (rowCount ?? 0) > 0;
  }
}
