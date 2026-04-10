import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PostDeletedEvent } from '../../../posts/domain/events/post-deleted.event';
import type { PostDeletedEventPayload } from '../../../posts/domain/events/post-deleted.event';
import { PostStatusChangedEvent } from '../../../posts/domain/events/post-status-changed.event';
import type { PostStatusChangedEventPayload } from '../../../posts/domain/events/post-status-changed.event';
import { UserFollowRepository } from '../../../users/domain/repositories/user-follow.repository';
import { UserRepository } from '../../../users/domain/repositories/user.repository';
import {
  CreateNotificationInput,
  NotificationRepository,
} from '../../domain/repositories/notification.repository';

@Injectable()
export class PostNotificationsEventHandler {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userFollowRepository: UserFollowRepository,
    private readonly notificationRepository: NotificationRepository,
  ) {}

  @OnEvent(PostStatusChangedEvent)
  public async handlePostStatusChanged(
    payload: PostStatusChangedEventPayload,
  ): Promise<void> {
    if (payload.currentStatus === 'PENDING_REVIEW') {
      const moderators = await this.userRepository.listUsersByRole('MODERATOR');

      await this.notificationRepository.createNotifications(
        moderators.map((moderator) => ({
          userId: moderator.id,
          type: 'POST_PENDING_REVIEW',
          title: 'Post Pending Review',
          message: `New post pending review: '${payload.title}'`,
          link: `/posts/${payload.slug}`,
          metadata: {
            postId: payload.postId,
            authorId: payload.authorId,
            actorId: payload.actorId,
          },
        })),
      );

      return;
    }

    if (payload.currentStatus === 'ACCEPTED') {
      const notifications: CreateNotificationInput[] = [
        {
          userId: payload.authorId,
          type: 'POST_APPROVED',
          title: 'Post Approved',
          message: `Your post '${payload.title}' has been approved`,
          link: `/posts/${payload.slug}`,
          metadata: {
            postId: payload.postId,
          },
        },
      ];

      const author = await this.userRepository.getUserById(payload.authorId);
      const followerIds = await this.userFollowRepository.getFollowerIdsOfUser(
        payload.authorId,
      );

      notifications.push(
        ...followerIds
          .filter((followerId) => followerId !== payload.authorId)
          .map((followerId) => ({
            userId: followerId,
            type: 'NEW_POST_FROM_FOLLOWED' as const,
            title: 'New Post from Followed Author',
            message: `${author?.username ?? 'A user'} published a new post: '${payload.title}'`,
            link: `/posts/${payload.slug}`,
            metadata: {
              postId: payload.postId,
              authorId: payload.authorId,
            },
          })),
      );

      await this.notificationRepository.createNotifications(notifications);
      return;
    }

    if (payload.currentStatus === 'REJECTED') {
      await this.notificationRepository.createNotifications([
        {
          userId: payload.authorId,
          type: 'POST_REJECTED',
          title: 'Post Rejected',
          message: `Your post '${payload.title}' has been rejected`,
          link: `/posts/${payload.slug}`,
          metadata: {
            postId: payload.postId,
          },
        },
      ]);
    }
  }

  @OnEvent(PostDeletedEvent)
  public async handlePostDeleted(payload: PostDeletedEventPayload): Promise<void> {
    if (payload.actorId === payload.authorId) {
      return;
    }

    await this.notificationRepository.createNotifications([
      {
        userId: payload.authorId,
        type: 'POST_DELETED',
        title: 'Post Deleted',
        message: `Your post '${payload.title}' has been deleted`,
        link: `/posts/${payload.slug}`,
        metadata: {
          postId: payload.postId,
          deletedBy: payload.actorId,
        },
      },
    ]);
  }
}
