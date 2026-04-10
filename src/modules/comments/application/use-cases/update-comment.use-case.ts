import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { CommentRepository } from '../../domain/repositories/comment.repository';

@Injectable()
export class UpdateCommentUseCase {
  constructor(private readonly commentRepository: CommentRepository) {}

  public async execute(
    commentId: string,
    content: string,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    const comment = await this.commentRepository.getCommentById(commentId);
    if (!comment) {
      throw new NotFoundException('Comment not found');
    }

    if (comment.authorId !== requester.id) {
      throw new ForbiddenException('Only comment author can update this comment');
    }

    const normalizedContent = content.trim();
    if (!normalizedContent.length || normalizedContent.length > 1000) {
      throw new BadRequestException('Comment content must be 1 to 1000 characters');
    }

    const updated = await this.commentRepository.updateComment(
      commentId,
      normalizedContent,
    );

    return {
      id: updated.id,
      postId: updated.postId,
      content: updated.content,
      author: {
        id: updated.authorId,
        username: updated.authorUsername,
      },
      createdAt: updated.createdAt,
      updatedAt: updated.updatedAt,
    };
  }
}
