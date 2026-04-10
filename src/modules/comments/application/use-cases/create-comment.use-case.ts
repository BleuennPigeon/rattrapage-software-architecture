import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import {
  CommentCreatedEvent,
  CommentCreatedEventPayload,
} from '../../domain/events/comment-created.event';
import { CommentRepository } from '../../domain/repositories/comment.repository';
import { PostRepository } from '../../../posts/domain/repositories/post.repository';

@Injectable()
export class CreateCommentUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly postRepository: PostRepository,
    private readonly commentRepository: CommentRepository,
  ) {}

  public async execute(
    postId: string,
    content: string,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    const post = await this.postRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const normalizedContent = content.trim();
    if (!normalizedContent.length || normalizedContent.length > 1000) {
      throw new BadRequestException('Comment content must be 1 to 1000 characters');
    }

    if (post.status !== 'ACCEPTED') {
      throw new ForbiddenException('Comments are allowed only on ACCEPTED posts');
    }

    const comment = await this.commentRepository.createComment(
      postId,
      requester.id,
      normalizedContent,
    );

    const payload: CommentCreatedEventPayload = {
      commentId: comment.id,
      postId,
      postSlug: post.slug,
      postTitle: post.title,
      postAuthorId: post.authorId,
      commentAuthorId: requester.id,
      commentAuthorUsername: requester.username,
    };

    await this.eventEmitter.emitAsync(CommentCreatedEvent, payload);

    return {
      id: comment.id,
      postId: comment.postId,
      content: comment.content,
      author: {
        id: comment.authorId,
        username: comment.authorUsername,
      },
      createdAt: comment.createdAt,
      updatedAt: comment.updatedAt,
    };
  }
}
