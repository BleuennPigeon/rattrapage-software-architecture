import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { TagEntity } from '../../domain/entities/tag.entity';
import {
  TagRepository,
  TagWithPostCount,
} from '../../domain/repositories/tag.repository';
import { SQLiteTagEntity } from '../entities/tag.sqlite.entity';

@Injectable()
export class SQLiteTagRepository implements TagRepository {
  constructor(private readonly dataSource: DataSource) {}

  public async createTag(name: string): Promise<TagEntity> {
    const repository = this.dataSource.getRepository(SQLiteTagEntity);
    const created = repository.create({ name });
    await repository.save(created);

    return this.toDomain(created);
  }

  public async listTags(): Promise<TagWithPostCount[]> {
    const rows = await this.dataSource
      .getRepository(SQLiteTagEntity)
      .createQueryBuilder('tag')
      .leftJoin('post_tags', 'postTags', 'postTags.tagId = tag.id')
      .select('tag.id', 'id')
      .addSelect('tag.name', 'name')
      .addSelect('tag.createdAt', 'createdAt')
      .addSelect('COUNT(postTags.postId)', 'postCount')
      .groupBy('tag.id')
      .orderBy('tag.name', 'ASC')
      .getRawMany<{
        id: string;
        name: string;
        createdAt: string;
        postCount: string;
      }>();

    return rows.map((row) => ({
      tag: new TagEntity(row.id, row.name, new Date(row.createdAt)),
      postCount: Number(row.postCount) || 0,
    }));
  }

  public async getTagById(id: string): Promise<TagEntity | undefined> {
    const row = await this.dataSource
      .getRepository(SQLiteTagEntity)
      .findOne({ where: { id } });

    return row ? this.toDomain(row) : undefined;
  }

  public async getTagByName(name: string): Promise<TagEntity | undefined> {
    const row = await this.dataSource
      .getRepository(SQLiteTagEntity)
      .findOne({ where: { name } });

    return row ? this.toDomain(row) : undefined;
  }

  public async updateTag(id: string, name: string): Promise<TagEntity> {
    await this.dataSource.getRepository(SQLiteTagEntity).update(id, { name });

    const row = await this.dataSource
      .getRepository(SQLiteTagEntity)
      .findOneOrFail({ where: { id } });

    return this.toDomain(row);
  }

  public async deleteTag(id: string): Promise<void> {
    await this.dataSource.getRepository(SQLiteTagEntity).delete(id);
  }

  private toDomain(row: SQLiteTagEntity): TagEntity {
    return new TagEntity(row.id, row.name, row.createdAt);
  }
}
