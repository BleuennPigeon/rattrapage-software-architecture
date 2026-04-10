import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { PostRepository } from '../../domain/repositories/post.repository';
import { validateManualSlug } from '../utils/slug.util';

@Injectable()
export class UpdatePostSlugUseCase {
  constructor(private readonly postRepository: PostRepository) {}

  public async execute(
    postId: string,
    slugInput: string,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
    const post = await this.postRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    if (!requester.permissions.posts.canUpdateSlug(post)) {
      throw new ForbiddenException('You cannot update this slug');
    }

    const slug = validateManualSlug(slugInput);
    const slugExists = await this.postRepository.slugExists(slug, post.id);
    if (slugExists) {
      throw new ConflictException('Slug already exists');
    }

    post.updateSlug(slug);
    await this.postRepository.updatePost(post);

    return post.toJSON();
  }
}
