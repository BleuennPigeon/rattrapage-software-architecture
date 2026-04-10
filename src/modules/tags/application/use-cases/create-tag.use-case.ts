import {
  ConflictException,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { TagEntity } from '../../domain/entities/tag.entity';
import { TagRepository } from '../../domain/repositories/tag.repository';

@Injectable()
export class CreateTagUseCase {
  constructor(private readonly tagRepository: TagRepository) {}

  public async execute(name: string, requester: UserEntity): Promise<TagEntity> {
    if (!requester.isAdmin()) {
      throw new ForbiddenException('Only admins can create tags');
    }

    const normalizedName = name.trim().toLowerCase();
    const existingTag = await this.tagRepository.getTagByName(normalizedName);
    if (existingTag) {
      throw new ConflictException('Tag name already exists');
    }

    return this.tagRepository.createTag(normalizedName);
  }
}
