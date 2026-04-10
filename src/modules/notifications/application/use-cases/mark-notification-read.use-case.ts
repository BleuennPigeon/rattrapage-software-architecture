import { Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { NotificationRepository } from '../../domain/repositories/notification.repository';

@Injectable()
export class MarkNotificationReadUseCase {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  public async execute(
    notificationId: string,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    const notification = await this.notificationRepository.markAsRead(
      requester.id,
      notificationId,
    );

    if (!notification) {
      throw new NotFoundException('Notification not found');
    }

    return notification;
  }
}
