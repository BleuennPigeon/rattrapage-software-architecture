import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import {
  PostStatusChangedEvent,
  PostStatusChangedEventPayload,
} from '../../domain/events/post-status-changed.event';
import { PostRepository } from '../../domain/repositories/post.repository';

type ModerationAction = 'approve' | 'reject';

@Injectable()
export class ModeratePostUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly postRepository: PostRepository,
  ) {}

  public async execute(
    postId: string,
    action: ModerationAction,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    if (!requester.permissions.posts.canModerate()) {
      throw new ForbiddenException('Only moderators can review posts');
    }

    const post = await this.postRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (post.status !== 'PENDING_REVIEW') {
      throw new BadRequestException('Post is not pending review');
    }

    const previousStatus = post.status;

    if (action === 'approve') {
      post.approve();
    } else {
      post.reject();
    }

    await this.postRepository.updatePost(post);

    const payload: PostStatusChangedEventPayload = {
      postId: post.id,
      title: post.title,
      slug: post.slug,
      authorId: post.authorId,
      actorId: requester.id,
      previousStatus,
      currentStatus: post.status,
    };

    await this.eventEmitter.emitAsync(PostStatusChangedEvent, payload);

    return post.toJSON();
  }
}
