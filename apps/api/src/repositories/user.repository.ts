import { eq, and, ilike, or, desc, count, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import type { CreateUserDTO, UpdateUserDTO, UserRole } from "@repo/types";
import { users } from "../db/schema";
import type * as schema from "../db/schema";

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
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async create(
    userData: CreateUserDTO & { password: string }
  ): Promise<UserEntity> {
    const [user] = await this.db
      .insert(users)
      .values({
        email: userData.email,
        password: userData.password,
        name: userData.name,
        role: userData.role,
        departmentId: userData.departmentId || null,
        phone: userData.phone || null,
        specialization: userData.specialization || null,
      })
      .returning();

    return this.mapToEntity(user);
  }

  async findById(id: string): Promise<UserEntity | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.id, id))
      .limit(1);

    return user ? this.mapToEntity(user) : null;
  }

  async findByEmail(email: string): Promise<UserEntity | null> {
    const [user] = await this.db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    return user ? this.mapToEntity(user) : null;
  }

  async findAll(
    page: number = 1,
    limit: number = 10,
    search?: string,
    role?: UserRole,
    departmentId?: string,
    isActive?: boolean
  ): Promise<{ users: UserEntity[]; total: number }> {
    const conditions = [];

    if (search) {
      conditions.push(
        or(ilike(users.name, `%${search}%`), ilike(users.email, `%${search}%`))
      );
    }

    if (role) {
      conditions.push(eq(users.role, role));
    }

    if (departmentId) {
      conditions.push(eq(users.departmentId, departmentId));
    }

    if (isActive !== undefined) {
      conditions.push(eq(users.isActive, isActive));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const offset = (page - 1) * limit;

    const [usersList, [{ value: total }]] = await Promise.all([
      this.db
        .select()
        .from(users)
        .where(whereClause)
        .orderBy(desc(users.createdAt))
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(users).where(whereClause),
    ]);

    return {
      users: usersList.map((u) => this.mapToEntity(u)),
      total: Number(total),
    };
  }

  async update(id: string, updates: UpdateUserDTO): Promise<UserEntity | null> {
    const updateData: Record<string, any> = {};

    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.role !== undefined) updateData.role = updates.role;
    if (updates.departmentId !== undefined)
      updateData.departmentId = updates.departmentId;
    if (updates.phone !== undefined) updateData.phone = updates.phone;
    if (updates.specialization !== undefined)
      updateData.specialization = updates.specialization;
    if (updates.permissions !== undefined)
      updateData.permissions = updates.permissions;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    if (Object.keys(updateData).length === 0) return this.findById(id);

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(users)
      .set(updateData)
      .where(eq(users.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async updateLastLogin(id: string): Promise<void> {
    await this.db
      .update(users)
      .set({ lastLoginAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(users.id, id));
  }

  async delete(id: string): Promise<boolean> {
    // Soft delete: mark user as inactive instead of actually deleting
    // This prevents foreign key constraint violations
    const result = await this.db
      .update(users)
      .set({ isActive: false, updatedAt: sql`CURRENT_TIMESTAMP` })
      .where(eq(users.id, id));
    return result.count > 0;
  }

  // Helper method to map database result to entity with snake_case fields
  private mapToEntity(user: typeof users.$inferSelect): UserEntity {
    return {
      id: user.id,
      email: user.email,
      password: user.password,
      name: user.name,
      role: user.role,
      department_id: user.departmentId,
      phone: user.phone,
      specialization: user.specialization,
      permissions: user.permissions as Record<string, any> | null,
      is_active: user.isActive ?? true,
      last_login_at: user.lastLoginAt,
      created_at: user.createdAt!,
      updated_at: user.updatedAt!,
    };
  }
}
