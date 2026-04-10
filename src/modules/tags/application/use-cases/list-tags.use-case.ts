import { Injectable } from '@nestjs/common';
import { TagRepository } from '../../domain/repositories/tag.repository';

@Injectable()
export class ListTagsUseCase {
  constructor(private readonly tagRepository: TagRepository) {}

  public async execute(): Promise<{
    tags: Array<Record<string, unknown>>;
  }> {
    const tags = await this.tagRepository.listTags();

    return {
      tags: tags.map(({ tag, postCount }) => ({
        ...tag.toJSON(),
        postCount,
      })),
    };
  }
}
