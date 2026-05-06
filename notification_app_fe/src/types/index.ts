export type NotificationType = 'Event' | 'Result' | 'Placement';

export interface ApiNotification {
  ID: string;
  Type: NotificationType;
  Message: string;
  Timestamp: string;
}

export interface AppNotification extends ApiNotification {
  isViewed: boolean;
  priorityScore: number;
}

export interface ApiResponse {
  notifications: ApiNotification[];
}

export interface PriorityLimit {
  limit: number;
}
