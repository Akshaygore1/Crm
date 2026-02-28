import { Pool } from "pg";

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
  constructor(private db: Pool) {}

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
    const query = `
      INSERT INTO activity_logs (
        user_id, action, entity_type, entity_id, 
        description, metadata, ip_address, user_agent
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *
    `;
    const { rows } = await this.db.query(query, [
      data.userId || null,
      data.action,
      data.entityType,
      data.entityId || null,
      data.description,
      data.metadata ? JSON.stringify(data.metadata) : null,
      data.ipAddress || null,
      data.userAgent || null,
    ]);
    return rows[0];
  }

  async findRecent(limit: number = 10): Promise<ActivityLogWithUser[]> {
    const query = `
      SELECT a.*, u.name as user_name
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      ORDER BY a.created_at DESC
      LIMIT $1
    `;
    const { rows } = await this.db.query(query, [limit]);
    return rows;
  }

  async findByUser(
    userId: string,
    limit: number = 50
  ): Promise<ActivityLogEntity[]> {
    const query = `
      SELECT * FROM activity_logs 
      WHERE user_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const { rows } = await this.db.query(query, [userId, limit]);
    return rows;
  }

  async findByEntity(
    entityType: string,
    entityId: string
  ): Promise<ActivityLogWithUser[]> {
    const query = `
      SELECT a.*, u.name as user_name
      FROM activity_logs a
      LEFT JOIN users u ON a.user_id = u.id
      WHERE a.entity_type = $1 AND a.entity_id = $2
      ORDER BY a.created_at DESC
    `;
    const { rows } = await this.db.query(query, [entityType, entityId]);
    return rows;
  }
}
