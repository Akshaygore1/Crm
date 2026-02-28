-- Up Migration
CREATE TABLE communication_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  patient_id UUID NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  appointment_id UUID REFERENCES appointments(id),
  
  -- Channel and type
  channel VARCHAR(20) NOT NULL CHECK (channel IN ('email', 'sms', 'whatsapp', 'phone')),
  message_type VARCHAR(50) NOT NULL 
    CHECK (message_type IN ('appointment_reminder', 'appointment_confirmation', 'appointment_cancelled', 
                            'payment_reminder', 'payment_received', 'follow_up', 'marketing', 'general')),
  
  -- Content
  subject VARCHAR(255),
  content TEXT NOT NULL,
  
  -- Recipient info
  recipient_address VARCHAR(255) NOT NULL, -- email or phone number
  
  -- Status tracking
  status VARCHAR(20) NOT NULL DEFAULT 'pending'
    CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'bounced')),
  
  -- Timestamps
  scheduled_at TIMESTAMP,
  sent_at TIMESTAMP,
  delivered_at TIMESTAMP,
  
  -- Error handling
  error_message TEXT,
  retry_count INTEGER DEFAULT 0,
  
  -- Audit
  created_by UUID REFERENCES users(id),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_comm_logs_patient ON communication_logs(patient_id);
CREATE INDEX idx_comm_logs_appointment ON communication_logs(appointment_id);
CREATE INDEX idx_comm_logs_channel ON communication_logs(channel);
CREATE INDEX idx_comm_logs_status ON communication_logs(status);
CREATE INDEX idx_comm_logs_created_at ON communication_logs(created_at);

-- Down Migration
-- DROP TABLE communication_logs;
