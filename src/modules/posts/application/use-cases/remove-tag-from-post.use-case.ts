import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { TagRepository } from '../../../tags/domain/repositories/tag.repository';
import { PostRepository } from '../../domain/repositories/post.repository';

@Injectable()
export class RemoveTagFromPostUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly tagRepository: TagRepository,
  ) {}

  public async execute(
    postId: string,
    tagId: string,
    requester: UserEntity,
  ): Promise<void> {
    const post = await this.postRepository.getPostById(postId);
    if (!post) {
      throw new NotFoundException('Post not found');
    }

    const tag = await this.tagRepository.getTagById(tagId);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    const canManageTags = post.authorId === requester.id || requester.isAdmin();
    if (!canManageTags) {
      throw new ForbiddenException('Only post author or admin can manage tags');
    }

    const removed = await this.postRepository.removeTagFromPost(postId, tagId);
    if (!removed) {
      throw new NotFoundException('Tag association not found');
    }
  }
}
