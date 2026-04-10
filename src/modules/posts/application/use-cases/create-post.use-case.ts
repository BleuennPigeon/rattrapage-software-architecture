import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { PostEntity } from '../../domain/entities/post.entity';
import { PostCreatedEvent } from '../../domain/events/post-created.event';
import { UserCannotCreatePostException } from '../../domain/exceptions/user-cannot-create-post.exception';
import { PostRepository } from '../../domain/repositories/post.repository';
import { CreatePostDto } from '../dtos/create-post.dto';
import {
  generateUniqueSlug,
  validateManualSlug,
} from '../utils/slug.util';

@Injectable()
export class CreatePostUseCase {
  constructor(
    private readonly eventEmitter: EventEmitter2,
    private readonly postRepository: PostRepository,
  ) {}

  public async execute(
    input: CreatePostDto,
    user: UserEntity,
  ): Promise<Record<string, unknown>> {
    if (!user.permissions.posts.canCreate()) {
      throw new UserCannotCreatePostException();
    }

    if (input.authorId !== user.id && !user.isAdmin()) {
      throw new ForbiddenException('Cannot create a post for another user');
    }

    const slug = input.slug
      ? validateManualSlug(input.slug)
      : await generateUniqueSlug(input.title, this.postRepository);

    const slugAlreadyExists = await this.postRepository.slugExists(slug);
    if (slugAlreadyExists) {
      throw new ConflictException('Slug already exists');
    }

    const post = PostEntity.create({
      title: input.title,
      content: input.content,
      authorId: input.authorId,
      slug,
    });

    await this.postRepository.createPost(post);

    this.eventEmitter.emit(PostCreatedEvent, {
      postId: post.id,
      authorId: input.authorId,
      title: post.title,
      slug: post.slug,
    });

    return post.toJSON();
  }
}
