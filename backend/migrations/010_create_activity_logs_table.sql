-- Up Migration
-- Activity logs for dashboard recent activity and audit trail

CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id),
  
  -- Action details
  action VARCHAR(50) NOT NULL, -- created, updated, deleted, viewed, login, logout
  entity_type VARCHAR(50) NOT NULL, -- patient, appointment, treatment, invoice, user
  entity_id UUID,
  
  -- Description for display
  description TEXT NOT NULL,
  
  -- Additional context
  metadata JSONB DEFAULT '{}',
  
  -- Request info
  ip_address VARCHAR(45),
  user_agent TEXT,
  
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_activity_logs_user ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_entity ON activity_logs(entity_type, entity_id);
CREATE INDEX idx_activity_logs_action ON activity_logs(action);
CREATE INDEX idx_activity_logs_created_at ON activity_logs(created_at DESC);

-- Down Migration
-- DROP TABLE activity_logs;
