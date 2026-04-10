import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { TagRepository } from '../../domain/repositories/tag.repository';

@Injectable()
export class DeleteTagUseCase {
  constructor(private readonly tagRepository: TagRepository) {}

  public async execute(id: string, requester: UserEntity): Promise<void> {
    if (!requester.isAdmin()) {
      throw new ForbiddenException('Only admins can delete tags');
    }

    const tag = await this.tagRepository.getTagById(id);
    if (!tag) {
      throw new NotFoundException('Tag not found');
    }

    await this.tagRepository.deleteTag(id);
  }
}
