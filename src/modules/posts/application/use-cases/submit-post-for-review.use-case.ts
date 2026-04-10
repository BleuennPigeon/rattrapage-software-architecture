import {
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

@Injectable()
export class SubmitPostForReviewUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly postRepository: PostRepository,
  ) {}

  public async execute(
    postId: string,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    const post = await this.postRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!requester.permissions.posts.canSubmitForReview(post)) {
      throw new ForbiddenException('Only the author can submit draft for review');
    }

    const previousStatus = post.status;
    post.submitForReview();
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
