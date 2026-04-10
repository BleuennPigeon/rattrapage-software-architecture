import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { TagEntity } from '../../domain/entities/tag.entity';
import { TagRepository } from '../../domain/repositories/tag.repository';

@Injectable()
export class UpdateTagUseCase {
  constructor(private readonly tagRepository: TagRepository) {}

  public async execute(
    id: string,
    name: string,
    requester: UserEntity,
  ): Promise<TagEntity> {
    if (!requester.isAdmin()) {
      throw new ForbiddenException('Only admins can update tags');
    }

    const tag = await this.tagRepository.getTagById(id);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    const normalizedName = name.trim().toLowerCase();
    const existingTag = await this.tagRepository.getTagByName(normalizedName);
    if (existingTag && existingTag.id !== id) {
      throw new ConflictException('Tag name already exists');
    }

    return this.tagRepository.updateTag(id, normalizedName);
  }
}
