import { eq, and, ilike, count, or, sql } from "drizzle-orm";
import type { PostgresJsDatabase } from "drizzle-orm/postgres-js";
import { medicines } from "../db/schema.js";
import type * as schema from "../db/schema.js";
import type { MedicineForm } from "../types/medicine.js";

export interface MedicineEntity {
  id: string;
  name: string;
  generic_name: string | null;
  category: string | null;
  form: string;
  is_active: boolean;
  created_at: Date;
  updated_at: Date;
}

export class MedicineRepository {
  constructor(private db: PostgresJsDatabase<typeof schema>) {}

  async create(data: {
    name: string;
    genericName?: string;
    category?: string;
    form?: string;
  }): Promise<MedicineEntity> {
    const [medicine] = await this.db
      .insert(medicines)
      .values({
        name: data.name,
        genericName: data.genericName || null,
        category: data.category || null,
        form: data.form || "tablet",
      })
      .returning();

    return this.mapToEntity(medicine);
  }

  async findById(id: string): Promise<MedicineEntity | null> {
    const [medicine] = await this.db
      .select()
      .from(medicines)
      .where(eq(medicines.id, id))
      .limit(1);

    return medicine ? this.mapToEntity(medicine) : null;
  }

  async findAll(
    page: number = 1,
    limit: number = 100,
    filters: {
      search?: string;
      category?: string;
      form?: MedicineForm;
      isActive?: boolean;
    } = {}
  ): Promise<{ medicines: MedicineEntity[]; total: number }> {
    const conditions = [];

    if (filters.search) {
      conditions.push(
        or(
          ilike(medicines.name, `%${filters.search}%`),
          ilike(medicines.genericName, `%${filters.search}%`)
        )
      );
    }
    if (filters.category) {
      conditions.push(eq(medicines.category, filters.category));
    }
    if (filters.form) {
      conditions.push(eq(medicines.form, filters.form));
    }
    if (filters.isActive !== undefined) {
      conditions.push(eq(medicines.isActive, filters.isActive));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const offset = (page - 1) * limit;

    const [medicineList, [{ value: total }]] = await Promise.all([
      this.db
        .select()
        .from(medicines)
        .where(whereClause)
        .orderBy(medicines.name)
        .limit(limit)
        .offset(offset),
      this.db.select({ value: count() }).from(medicines).where(whereClause),
    ]);

    return {
      medicines: medicineList.map((m) => this.mapToEntity(m)),
      total: Number(total),
    };
  }

  async update(
    id: string,
    updates: {
      name?: string;
      genericName?: string;
      category?: string;
      form?: string;
      isActive?: boolean;
    }
  ): Promise<MedicineEntity | null> {
    const updateData: Record<string, any> = {};

    if (updates.name !== undefined) updateData.name = updates.name;
    if (updates.genericName !== undefined)
      updateData.genericName = updates.genericName;
    if (updates.category !== undefined) updateData.category = updates.category;
    if (updates.form !== undefined) updateData.form = updates.form;
    if (updates.isActive !== undefined) updateData.isActive = updates.isActive;

    if (Object.keys(updateData).length === 0) {
      return this.findById(id);
    }

    updateData.updatedAt = sql`CURRENT_TIMESTAMP`;

    const [updated] = await this.db
      .update(medicines)
      .set(updateData)
      .where(eq(medicines.id, id))
      .returning();

    return updated ? this.mapToEntity(updated) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.db
      .delete(medicines)
      .where(eq(medicines.id, id));
    return result.count > 0;
  }

  async getCategories(): Promise<string[]> {
    const result = await this.db
      .selectDistinct({ category: medicines.category })
      .from(medicines)
      .where(sql`${medicines.category} IS NOT NULL`)
      .orderBy(medicines.category);

    return result.map((r) => r.category!).filter(Boolean);
  }

  private mapToEntity(
    medicine: typeof medicines.$inferSelect
  ): MedicineEntity {
    return {
      id: medicine.id,
      name: medicine.name,
      generic_name: medicine.genericName,
      category: medicine.category,
      form: medicine.form || "tablet",
      is_active: medicine.isActive ?? true,
      created_at: medicine.createdAt!,
      updated_at: medicine.updatedAt!,
    };
  }
}
