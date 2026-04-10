import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { TagRepository } from '../../../tags/domain/repositories/tag.repository';
import { PostRepository } from '../../domain/repositories/post.repository';

@Injectable()
export class AddTagToPostUseCase {
  constructor(
    private readonly postRepository: PostRepository,
    private readonly tagRepository: TagRepository,
  ) {}

  public async execute(
    postId: string,
    tagId: string,
    requester: UserEntity,
  ): Promise<Record<string, unknown>> {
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

    if (post.tags.some((postTag) => postTag.id === tag.id)) {
      throw new ConflictException('Tag is already associated with the post');
    }

    const added = await this.postRepository.addTagToPost(postId, tagId);
    if (!added) {
      throw new ConflictException('Tag is already associated with the post');
    }

    const updatedPost = await this.postRepository.getPostById(postId);
    if (!updatedPost) {
      throw new NotFoundException('Post not found');
    }

    return updatedPost.toJSON();
  }
}
