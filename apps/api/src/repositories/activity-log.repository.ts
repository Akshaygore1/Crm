import { eq, desc, and } from "drizzle-orm";
import { db } from "../db";
import { activityLogs, users } from "../db/schema";

export interface ActivityLogEntity {
  id: string;
  user_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  description: string;
  metadata: Record<string, any> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: Date;
}

export interface ActivityLogWithUser extends ActivityLogEntity {
  user_name?: string;
}

export class ActivityLogRepository {
  constructor(private database: typeof db) {}

  async create(data: {
    userId?: string;
    action: string;
    entityType: string;
    entityId?: string;
    description: string;
    metadata?: Record<string, any>;
    ipAddress?: string;
    userAgent?: string;
  }): Promise<ActivityLogEntity> {
    const [result] = await this.database
      .insert(activityLogs)
      .values({
        userId: data.userId || null,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId || null,
        description: data.description,
        metadata: data.metadata || null,
        ipAddress: data.ipAddress || null,
        userAgent: data.userAgent || null,
      })
      .returning();

    return this.mapToEntity(result);
  }

  async findRecent(limit: number = 10): Promise<ActivityLogWithUser[]> {
    const results = await this.database
      .select({
        id: activityLogs.id,
        userId: activityLogs.userId,
        action: activityLogs.action,
        entityType: activityLogs.entityType,
        entityId: activityLogs.entityId,
        description: activityLogs.description,
        metadata: activityLogs.metadata,
        ipAddress: activityLogs.ipAddress,
        userAgent: activityLogs.userAgent,
        createdAt: activityLogs.createdAt,
        userName: users.name,
      })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .orderBy(desc(activityLogs.createdAt))
      .limit(limit);

    return results.map((row) => ({
      id: row.id,
      user_id: row.userId,
      action: row.action,
      entity_type: row.entityType,
      entity_id: row.entityId,
      description: row.description,
      metadata: row.metadata as Record<string, any> | null,
      ip_address: row.ipAddress,
      user_agent: row.userAgent,
      created_at: row.createdAt!,
      user_name: row.userName || undefined,
    }));
  }

  async findByUser(
    userId: string,
    limit: number = 50
  ): Promise<ActivityLogEntity[]> {
    const results = await this.database
      .select()
      .from(activityLogs)
      .where(eq(activityLogs.userId, userId))
      .orderBy(desc(activityLogs.createdAt))
      .limit(limit);

    return results.map(this.mapToEntity);
  }

  async findByEntity(
    entityType: string,
    entityId: string
  ): Promise<ActivityLogWithUser[]> {
    const results = await this.database
      .select({
        id: activityLogs.id,
        userId: activityLogs.userId,
        action: activityLogs.action,
        entityType: activityLogs.entityType,
        entityId: activityLogs.entityId,
        description: activityLogs.description,
        metadata: activityLogs.metadata,
        ipAddress: activityLogs.ipAddress,
        userAgent: activityLogs.userAgent,
        createdAt: activityLogs.createdAt,
        userName: users.name,
      })
      .from(activityLogs)
      .leftJoin(users, eq(activityLogs.userId, users.id))
      .where(
        and(
          eq(activityLogs.entityType, entityType),
          eq(activityLogs.entityId, entityId)
        )
      )
      .orderBy(desc(activityLogs.createdAt));

    return results.map((row) => ({
      id: row.id,
      user_id: row.userId,
      action: row.action,
      entity_type: row.entityType,
      entity_id: row.entityId,
      description: row.description,
      metadata: row.metadata as Record<string, any> | null,
      ip_address: row.ipAddress,
      user_agent: row.userAgent,
      created_at: row.createdAt!,
      user_name: row.userName || undefined,
    }));
  }

  private mapToEntity(
    row: typeof activityLogs.$inferSelect
  ): ActivityLogEntity {
    return {
      id: row.id,
      user_id: row.userId,
      action: row.action,
      entity_type: row.entityType,
      entity_id: row.entityId,
      description: row.description,
      metadata: row.metadata as Record<string, any> | null,
      ip_address: row.ipAddress,
      user_agent: row.userAgent,
      created_at: row.createdAt!,
    };
  }
}
