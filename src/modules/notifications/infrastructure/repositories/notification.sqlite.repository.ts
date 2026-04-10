import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  CreateNotificationInput,
  ListNotificationsParams,
  NotificationRecord,
  NotificationRepository,
  PaginatedNotifications,
} from '../../domain/repositories/notification.repository';
import { SQLiteNotificationEntity } from '../entities/notification.sqlite.entity';

@Injectable()
export class SQLiteNotificationRepository implements NotificationRepository {
  constructor(private readonly dataSource: DataSource) {}

  public async createNotifications(input: CreateNotificationInput[]): Promise<void> {
    if (!input.length) {
      return;
    }

    const rows = input.map((item) => ({
      userId: item.userId,
      type: item.type,
      title: item.title,
      message: item.message,
      link: item.link,
      metadata: item.metadata ?? {},
    }));

    await this.dataSource.getRepository(SQLiteNotificationEntity).save(rows);
  }

  public async getNotificationById(
    id: string,
  ): Promise<NotificationRecord | undefined> {
    const row = await this.dataSource
      .getRepository(SQLiteNotificationEntity)
      .findOne({ where: { id } });

    return row ? this.toRecord(row) : undefined;
  }

  public async listNotifications(
    params: ListNotificationsParams,
  ): Promise<PaginatedNotifications> {
    const repository = this.dataSource.getRepository(SQLiteNotificationEntity);

    const baseQueryBuilder = repository
      .createQueryBuilder('notification')
      .where('notification.userId = :userId', { userId: params.userId });

    if (params.isRead !== 'all') {
      baseQueryBuilder.andWhere('notification.isRead = :isRead', {
        isRead: params.isRead === 'true',
      });
    }

    const paginatedQueryBuilder = baseQueryBuilder
      .clone()
      .orderBy('notification.createdAt', 'DESC')
      .skip((params.page - 1) * params.pageSize)
      .take(params.pageSize);

    const [rows, total, unreadCount] = await Promise.all([
      paginatedQueryBuilder.getMany(),
      baseQueryBuilder.getCount(),
      repository.count({ where: { userId: params.userId, isRead: false } }),
    ]);

    return {
      notifications: rows.map((row) => this.toRecord(row)),
      total,
      unreadCount,
      page: params.page,
      pageSize: params.pageSize,
    };
  }

  public async markAsRead(
    userId: string,
    id: string,
  ): Promise<NotificationRecord | undefined> {
    await this.dataSource
      .getRepository(SQLiteNotificationEntity)
      .update({ id, userId }, { isRead: true });

    const row = await this.dataSource
      .getRepository(SQLiteNotificationEntity)
      .findOne({ where: { id, userId } });

    return row ? this.toRecord(row) : undefined;
  }

  public async markAllAsRead(userId: string): Promise<number> {
    const result = await this.dataSource
      .getRepository(SQLiteNotificationEntity)
      .createQueryBuilder()
      .update(SQLiteNotificationEntity)
      .set({ isRead: true })
      .where('userId = :userId', { userId })
      .andWhere('isRead = :isRead', { isRead: false })
      .execute();

    return result.affected ?? 0;
  }

  private toRecord(row: SQLiteNotificationEntity): NotificationRecord {
    return {
      id: row.id,
      userId: row.userId,
      type: row.type,
      title: row.title,
      message: row.message,
      link: row.link,
      isRead: row.isRead,
      createdAt: row.createdAt.toISOString(),
      metadata: row.metadata ?? {},
    };
  }
}
