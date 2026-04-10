import { Injectable } from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { ListNotificationsQueryDto } from '../dtos/list-notifications.query.dto';
import { NotificationRepository } from '../../domain/repositories/notification.repository';

@Injectable()
export class GetMyNotificationsUseCase {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  public async execute(
    requester: UserEntity,
    query: ListNotificationsQueryDto,
  ): Promise<{
    notifications: Array<Record<string, unknown>>;
    total: number;
    unreadCount: number;
    page: number;
    pageSize: number;
  }> {
    const result = await this.notificationRepository.listNotifications({
      userId: requester.id,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20,
      isRead: query.isRead ?? 'all',
    });

    return {
      notifications: result.notifications,
      total: result.total,
      unreadCount: result.unreadCount,
      page: result.page,
      pageSize: result.pageSize,
    };
  }
}
