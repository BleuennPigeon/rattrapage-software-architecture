import { NotificationType } from '../../infrastructure/entities/notification.sqlite.entity';

export type NotificationRecord = {
  id: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  isRead: boolean;
  createdAt: string;
  metadata: Record<string, unknown>;
};

export type CreateNotificationInput = {
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  link: string;
  metadata?: Record<string, unknown>;
};

export type ListNotificationsParams = {
  userId: string;
  page: number;
  pageSize: number;
  isRead: 'true' | 'false' | 'all';
};

export type PaginatedNotifications = {
  notifications: NotificationRecord[];
  total: number;
  unreadCount: number;
  page: number;
  pageSize: number;
};

export abstract class NotificationRepository {
  public abstract createNotifications(
    input: CreateNotificationInput[],
  ): Promise<void>;

  public abstract getNotificationById(
    id: string,
  ): Promise<NotificationRecord | undefined>;

  public abstract listNotifications(
    params: ListNotificationsParams,
  ): Promise<PaginatedNotifications>;

  public abstract markAsRead(
    userId: string,
    id: string,
  ): Promise<NotificationRecord | undefined>;

  public abstract markAllAsRead(userId: string): Promise<number>;
}
