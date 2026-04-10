import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { LoggingService } from '../../../shared/logging/domain/services/logging.service';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { PostUpdatedEvent } from '../../domain/events/post-updated.event';
import { PostRepository } from '../../domain/repositories/post.repository';
import { UpdatePostDto } from '../dtos/update-post.dto';

@Injectable()
export class UpdatePostUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly postRepository: PostRepository,
    private readonly loggingService: LoggingService,
  ) {}

  public async execute(
    id: string,
    input: UpdatePostDto,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    this.loggingService.log('UpdatePostUseCase.execute');
    const post = await this.postRepository.getPostById(id);

    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!requester.permissions.posts.canUpdateContent(post)) {
      throw new ForbiddenException('You cannot update this post');
    }

    post.update(input.title, input.content);
    await this.postRepository.updatePost(post);

    this.eventEmitter.emit(PostUpdatedEvent, {
      postId: post.id,
      title: post.title,
      slug: post.slug,
      authorId: post.authorId,
    });

    return post.toJSON();
  }
}
