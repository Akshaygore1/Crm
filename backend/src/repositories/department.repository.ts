import { eq, and, count, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { departments, users } from "../db/schema";
import type * as schema from "../db/schema";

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
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async create(data: {
    name: string;
    description?: string;
    headDoctorId?: string;
    color?: string;
  }): Promise<DepartmentEntity> {
    const [department] = await this.db
      .insert(departments)
      .values({
        name: data.name,
        description: data.description || null,
        headDoctorId: data.headDoctorId || null,
        color: data.color || "#3b82f6",
      })
      .returning();

    return this.mapToEntity(department, null);
  }

  async findById(id: string): Promise<DepartmentEntity | null> {
    const result = await this.db
      .select({
        department: departments,
        headDoctorName: users.name,
      })
      .from(departments)
      .leftJoin(users, eq(departments.headDoctorId, users.id))
      .where(eq(departments.id, id))
      .limit(1);

    if (!result.length) return null;

    return this.mapToEntity(result[0].department, result[0].headDoctorName);
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    isActive?: boolean
  ): Promise<{ departments: DepartmentEntity[]; total: number }> {
    const conditions = [];

    if (isActive !== undefined) {
      conditions.push(eq(departments.isActive, isActive));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const [departmentsList, [{ value: total }]] = await Promise.all([
      this.db
        .select({
          department: departments,
          headDoctorName: users.name,
        })
        .from(departments)
        .leftJoin(users, eq(departments.headDoctorId, users.id))
        .where(whereClause)
        .orderBy(departments.name)
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(departments).where(whereClause),
    ]);

    return {
      departments: departmentsList.map((d) =>
        this.mapToEntity(d.department, d.headDoctorName)
      ),
      total: Number(total),
    };
  }

  async findAllActive(): Promise<DepartmentEntity[]> {
    const result = await this.db
      .select({
        department: departments,
        headDoctorName: users.name,
      })
      .from(departments)
      .leftJoin(users, eq(departments.headDoctorId, users.id))
      .where(eq(departments.isActive, true))
      .orderBy(departments.name);

    return result.map((d) => this.mapToEntity(d.department, d.headDoctorName));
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
    const updateData: Record<string, any> = {};

    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.description !== undefined)
      updateData.description = updates.description;
    if (updates.headDoctorId !== undefined)
      updateData.headDoctorId = updates.headDoctorId;
    if (updates.color !== undefined) updateData.color = updates.color;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    if (Object.keys(updateData).length === 0) return this.findById(id);

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(departments)
      .set(updateData)
      .where(eq(departments.id, id))
      .returning();

    if (!updated) return null;

    return this.findById(id);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .delete(departments)
      .where(eq(departments.id, id));
    return result.count > 0;
  }

  private mapToEntity(
    department: typeof departments.$inferSelect,
    headDoctorName: string | null
  ): DepartmentEntity {
    return {
      id: department.id,
      name: department.name,
      description: department.description,
      head_doctor_id: department.headDoctorId,
      head_doctor_name: headDoctorName,
      color: department.color ?? "#3b82f6",
      is_active: department.isActive ?? true,
      created_at: department.createdAt!,
      updated_at: department.updatedAt!,
    };
  }
}
