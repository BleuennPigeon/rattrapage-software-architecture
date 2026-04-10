import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { LoggingService } from '../../../shared/logging/domain/services/logging.service';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import {
  PostDeletedEvent,
  PostDeletedEventPayload,
} from '../../domain/events/post-deleted.event';
import { PostRepository } from '../../domain/repositories/post.repository';

@Injectable()
export class DeletePostUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly postRepository: PostRepository,
    private readonly loggingService: LoggingService,
  ) {}

  public async execute(id: string, requester: UserEntity): Promise<void> {
    this.loggingService.log('DeletePostUseCase.execute');

    const post = await this.postRepository.getPostById(id);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!requester.permissions.posts.canDeletePost(post)) {
      throw new ForbiddenException('You cannot delete this post');
    }

    await this.postRepository.deletePost(id);

    const payload: PostDeletedEventPayload = {
      postId: post.id,
      title: post.title,
      slug: post.slug,
      authorId: post.authorId,
      actorId: requester.id,
    };

    await this.eventEmitter.emitAsync(PostDeletedEvent, payload);
  }
}
