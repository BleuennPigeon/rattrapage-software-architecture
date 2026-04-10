import { ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PostEntity } from '../../../posts/domain/entities/post.entity';
import { PostRepository } from '../../../posts/domain/repositories/post.repository';
import { CommentCreatedEvent } from '../../domain/events/comment-created.event';
import { CommentRepository } from '../../domain/repositories/comment.repository';
import { CreateCommentUseCase } from './create-comment.use-case';

describe('CreateCommentUseCase', () => {
  let useCase: CreateCommentUseCase;
  let postRepository: jest.Mocked<PostRepository>;
  let commentRepository: jest.Mocked<CommentRepository>;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  beforeEach(() => {
    postRepository = {
      getPostById: jest.fn(),
    } as unknown as jest.Mocked<PostRepository>;

    commentRepository = {
      createComment: jest.fn(),
    } as unknown as jest.Mocked<CommentRepository>;

    eventEmitter = {
      emitAsync: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<EventEmitter2>;

    useCase = new CreateCommentUseCase(
      eventEmitter,
      postRepository,
      commentRepository,
    );
  });

  it('creates comment on accepted post and emits event', async () => {
    const post = PostEntity.reconstitute({
      id: 'post-1',
      title: 'Accepted post',
      slug: 'accepted-post',
      content: 'content',
      authorId: 'writer-1',
      status: 'ACCEPTED',
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: new Date(),
    });

    postRepository.getPostById.mockResolvedValue(post);
    commentRepository.createComment.mockResolvedValue({
      id: 'comment-1',
      postId: 'post-1',
      content: 'Great article',
      authorId: 'reader-1',
      authorUsername: 'reader_user',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    const requester = { id: 'reader-1', username: 'reader_user' };

    await useCase.execute('post-1', 'Great article', requester as any);

    expect(commentRepository.createComment).toHaveBeenCalledTimes(1);
    expect(eventEmitter.emitAsync).toHaveBeenCalledWith(
      CommentCreatedEvent,
      expect.objectContaining({
        postId: 'post-1',
        postAuthorId: 'writer-1',
      }),
    );
  });

  it('rejects comment creation on non accepted post', async () => {
    const post = PostEntity.reconstitute({
      id: 'post-2',
      title: 'Draft post',
      slug: 'draft-post',
      content: 'content',
      authorId: 'writer-1',
      status: 'DRAFT',
      createdAt: new Date(),
      updatedAt: new Date(),
      publishedAt: null,
    });

    postRepository.getPostById.mockResolvedValue(post);

    await expect(
      useCase.execute('post-2', 'Will fail', {
        id: 'reader-1',
        username: 'reader_user',
      } as any),
    ).rejects.toThrow(ForbiddenException);

    expect(commentRepository.createComment).not.toHaveBeenCalled();
  });
});
