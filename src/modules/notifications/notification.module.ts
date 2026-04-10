import { Module } from '@nestjs/common';
import { UserModule } from '../users/user.module';
import { AuthModule } from '../shared/auth/auth.module';
import { NotificationRepository } from './domain/repositories/notification.repository';
import { SQLiteNotificationRepository } from './infrastructure/repositories/notification.sqlite.repository';
import { NotificationController } from './infrastructure/controllers/notification.controller';
import { GetMyNotificationsUseCase } from './application/use-cases/get-my-notifications.use-case';
import { MarkNotificationReadUseCase } from './application/use-cases/mark-notification-read.use-case';
import { MarkAllNotificationsReadUseCase } from './application/use-cases/mark-all-notifications-read.use-case';
import { PostNotificationsEventHandler } from './application/handlers/post-notifications.event-handler';
import { CommentNotificationsEventHandler } from './application/handlers/comment-notifications.event-handler';

@Module({
  imports: [AuthModule, UserModule],
  controllers: [NotificationController],
  providers: [
    {
      provide: NotificationRepository,
      useClass: SQLiteNotificationRepository,
    },
    GetMyNotificationsUseCase,
    MarkNotificationReadUseCase,
    MarkAllNotificationsReadUseCase,
    PostNotificationsEventHandler,
    CommentNotificationsEventHandler,
  ],
})
export class NotificationModule {}
