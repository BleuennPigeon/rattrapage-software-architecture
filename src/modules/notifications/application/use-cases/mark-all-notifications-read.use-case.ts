import { Injectable } from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { NotificationRepository } from '../../domain/repositories/notification.repository';

@Injectable()
export class MarkAllNotificationsReadUseCase {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  public async execute(requester: UserEntity): Promise<{ markedCount: number }> {
    const markedCount = await this.notificationRepository.markAllAsRead(
      requester.id,
    );

    return { markedCount };
  }
}
