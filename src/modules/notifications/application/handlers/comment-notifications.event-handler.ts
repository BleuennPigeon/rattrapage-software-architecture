import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { CommentCreatedEvent } from '../../../comments/domain/events/comment-created.event';
import type { CommentCreatedEventPayload } from '../../../comments/domain/events/comment-created.event';
import { NotificationRepository } from '../../domain/repositories/notification.repository';

@Injectable()
export class CommentNotificationsEventHandler {
  constructor(private readonly notificationRepository: NotificationRepository) {}

  @OnEvent(CommentCreatedEvent)
  public async handle(payload: CommentCreatedEventPayload): Promise<void> {
    if (payload.commentAuthorId === payload.postAuthorId) {
      return;
    }

    await this.notificationRepository.createNotifications([
      {
        userId: payload.postAuthorId,
        type: 'NEW_COMMENT',
        title: 'New Comment',
        message: `${payload.commentAuthorUsername} commented on your post '${payload.postTitle}'`,
        link: `/posts/${payload.postSlug}#comment-${payload.commentId}`,
        metadata: {
          postId: payload.postId,
          commentId: payload.commentId,
          authorId: payload.commentAuthorId,
        },
      },
    ]);
  }
}
