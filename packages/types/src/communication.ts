// Communication types
export type CommunicationChannel = "email" | "sms" | "whatsapp" | "phone";
export type MessageType =
  | "appointment_reminder"
  | "appointment_confirmation"
  | "appointment_cancelled"
  | "payment_reminder"
  | "payment_received"
  | "follow_up"
  | "marketing"
  | "general";
export type CommunicationStatus =
  | "pending"
  | "sent"
  | "delivered"
  | "failed"
  | "bounced";

export interface CommunicationLog {
  id: string;
  patientId: string;
  appointmentId?: string;

  channel: CommunicationChannel;
  messageType: MessageType;

  subject?: string;
  content: string;
  recipientAddress: string;

  status: CommunicationStatus;

  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;

  errorMessage?: string;
  retryCount: number;

  createdBy?: string;
  createdAt: string;
}

export interface CommunicationLogWithDetails extends CommunicationLog {
  patientName?: string;
  createdByName?: string;
}

export interface SendMessageDTO {
  patientId: string;
  appointmentId?: string;
  channel: CommunicationChannel;
  messageType: MessageType;
  subject?: string;
  content: string;
  scheduledAt?: string;
}

export interface CommunicationListQuery {
  page?: number;
  limit?: number;
  patientId?: string;
  channel?: CommunicationChannel;
  messageType?: MessageType;
  status?: CommunicationStatus;
  startDate?: string;
  endDate?: string;
}

// Message templates
export interface MessageTemplate {
  id: string;
  name: string;
  channel: CommunicationChannel;
  messageType: MessageType;
  subject?: string;
  content: string;
  variables: string[]; // e.g., ['patientName', 'appointmentDate', 'doctorName']
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}
