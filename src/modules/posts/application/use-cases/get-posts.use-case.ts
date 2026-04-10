import { Injectable } from '@nestjs/common';
import { LoggingService } from '../../../shared/logging/domain/services/logging.service';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { PostEntity } from '../../domain/entities/post.entity';
import { ListPostsQueryDto } from '../dtos/list-posts.query.dto';
import { PostRepository } from '../../domain/repositories/post.repository';

@Injectable()
export class GetPostsUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly loggingService: LoggingService,
  ) {}

  public async execute(
    query: ListPostsQueryDto,
    requester?: UserEntity,
  ): Promise<{
    posts: Record<string, unknown>[];
    total: number;
    page: number;
    pageSize: number;
  }> {
    this.loggingService.log('GetPostsUseCase.execute');

    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const tags = query.tags
      ? query.tags
          .split(',')
          .map((tag) => tag.trim().toLowerCase())
          .filter(Boolean)
      : undefined;

    const result = await this.postRepository.getPosts({
      page,
      pageSize,
      tags,
      status: query.status,
      authorId: query.authorId,
      requesterId: requester?.id,
      requesterRole: requester?.role,
    });

    return {
      posts: result.posts.map((post: PostEntity) => post.toJSON()),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }
}
