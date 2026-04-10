import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PostRepository } from '../../../posts/domain/repositories/post.repository';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { CommentRepository } from '../../domain/repositories/comment.repository';

@Injectable()
export class DeleteCommentUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly commentRepository: CommentRepository,
  ) {}

  public async execute(commentId: string, requester: UserEntity): Promise<void> {
    const comment = await this.commentRepository.getCommentById(commentId);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    const canDeleteAsRole = requester.isAdmin() || requester.isModerator();
    const canDeleteAsAuthor = comment.authorId === requester.id;

    let canDeleteAsPostAuthor = false;
    if (!canDeleteAsRole && !canDeleteAsAuthor) {
      const post = await this.postRepository.getPostById(comment.postId);
      canDeleteAsPostAuthor = !!post && post.authorId === requester.id;
    }

    if (!canDeleteAsRole && !canDeleteAsAuthor && !canDeleteAsPostAuthor) {
      throw new ForbiddenException('You cannot delete this comment');
    }

    await this.commentRepository.deleteComment(commentId);
  }
}
