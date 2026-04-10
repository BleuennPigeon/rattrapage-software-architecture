import { ForbiddenException } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PostEntity } from '../../domain/entities/post.entity';
import { PostStatusChangedEvent } from '../../domain/events/post-status-changed.event';
import { PostRepository } from '../../domain/repositories/post.repository';
import { SubmitPostForReviewUseCase } from './submit-post-for-review.use-case';

describe('SubmitPostForReviewUseCase', () => {
  let useCase: SubmitPostForReviewUseCase;
  let postRepository: jest.Mocked<PostRepository>;
  let eventEmitter: jest.Mocked<EventEmitter2>;

  beforeEach(() => {
    postRepository = {
      getPostById: jest.fn(),
      updatePost: jest.fn().mockResolvedValue(undefined),
    } as unknown as jest.Mocked<PostRepository>;

    eventEmitter = {
      emitAsync: jest.fn().mockResolvedValue([]),
    } as unknown as jest.Mocked<EventEmitter2>;

    useCase = new SubmitPostForReviewUseCase(eventEmitter, postRepository);
  });

  it('submits a draft post for review and emits status change event', async () => {
    const post = PostEntity.create({
      title: 'Post title',
      content: 'Post content',
      authorId: 'writer-1',
      slug: 'post-title',
    });

    postRepository.getPostById.mockResolvedValue(post);

    const requester = {
      id: 'writer-1',
      permissions: {
        posts: {
          canSubmitForReview: () => true,
        },
      },
    };

    const result = await useCase.execute(
      post.id,
      requester as unknown as any,
    );

    expect((result.status as string) ?? result['status']).toBe('PENDING_REVIEW');
    expect(postRepository.updatePost).toHaveBeenCalledTimes(1);
    expect(eventEmitter.emitAsync).toHaveBeenCalledWith(
      PostStatusChangedEvent,
      expect.objectContaining({
        postId: post.id,
        currentStatus: 'PENDING_REVIEW',
      }),
    );
  });

  it('throws when requester cannot submit post for review', async () => {
    const post = PostEntity.create({
      title: 'Post title',
      content: 'Post content',
      authorId: 'writer-1',
      slug: 'post-title',
    });

    postRepository.getPostById.mockResolvedValue(post);

    const requester = {
      id: 'writer-2',
      permissions: {
        posts: {
          canSubmitForReview: () => false,
        },
      },
    };

    await expect(
      useCase.execute(post.id, requester as unknown as any),
    ).rejects.toThrow(ForbiddenException);
    expect(postRepository.updatePost).not.toHaveBeenCalled();
  });
});
