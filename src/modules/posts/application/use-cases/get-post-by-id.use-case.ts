import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LoggingService } from '../../../shared/logging/domain/services/logging.service';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { PostEntity } from '../../domain/entities/post.entity';
import { PostRepository } from '../../domain/repositories/post.repository';

@Injectable()
export class GetPostByIdUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly loggingService: LoggingService,
  ) {}

  public async execute(
    idOrSlug: string,
    user?: UserEntity,
  ): Promise<PostEntity> {
    this.loggingService.log('GetPostByIdUseCase.execute');
    const post = await this.postRepository.getPostByIdOrSlug(idOrSlug);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!user) {
      if (post.status !== 'ACCEPTED') {
        throw new ForbiddenException('You cannot view this post');
      }

      return post;
    }

    if (!user.permissions.posts.canReadPost(post)) {
      throw new ForbiddenException('You cannot view this post');
    }

    return post;
  }
}
