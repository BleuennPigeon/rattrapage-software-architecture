import { Injectable, NotFoundException } from '@nestjs/common';
import { PostRepository } from '../../../posts/domain/repositories/post.repository';
import { ListCommentsQueryDto } from '../dtos/list-comments.query.dto';
import { CommentRepository } from '../../domain/repositories/comment.repository';

@Injectable()
export class ListCommentsUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly commentRepository: CommentRepository,
  ) {}

  public async execute(
    postId: string,
    query: ListCommentsQueryDto,
  ): Promise<{
    comments: Array<Record<string, unknown>>;
    total: number;
    page: number;
    pageSize: number;
  }> {
    const post = await this.postRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const result = await this.commentRepository.listComments({
      postId,
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20,
      sortBy: query.sortBy ?? 'createdAt',
      order: query.order ?? 'desc',
    });

    return {
      comments: result.comments.map((comment) => ({
        id: comment.id,
        postId: comment.postId,
        content: comment.content,
        author: {
          id: comment.authorId,
          username: comment.authorUsername,
        },
        createdAt: comment.createdAt,
        updatedAt: comment.updatedAt,
      })),
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }
}
