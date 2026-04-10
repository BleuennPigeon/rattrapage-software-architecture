import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { PostEntity } from '../../domain/entities/post.entity';
import {
  ListPostsInput,
  PaginatedPosts,
  PostRepository,
} from '../../domain/repositories/post.repository';
import { SQLitePostEntity } from '../entities/post.sqlite.entity';
import { SQLiteTagEntity } from '../../../tags/infrastructure/entities/tag.sqlite.entity';

@Injectable()
export class SQLitePostRepository implements PostRepository {
  constructor(private readonly dataSource: DataSource) {}

  public async getPosts(input: ListPostsInput): Promise<PaginatedPosts> {
    const queryBuilder = this.dataSource
      .getRepository(SQLitePostEntity)
      .createQueryBuilder('post')
      .leftJoinAndSelect('post.author', 'author')
      .leftJoinAndSelect('post.tags', 'tag')
      .orderBy('post.createdAt', 'DESC')
      .distinct(true);

    const isModeratorOrAdmin =
      input.requesterRole === 'MODERATOR' || input.requesterRole === 'ADMIN';

    if (!isModeratorOrAdmin) {
      if (input.requesterId) {
        queryBuilder.andWhere(
          '(post.status = :acceptedStatus OR post.authorId = :requesterId)',
          {
            acceptedStatus: 'ACCEPTED',
            requesterId: input.requesterId,
          },
        );
      } else {
        queryBuilder.andWhere('post.status = :acceptedStatus', {
          acceptedStatus: 'ACCEPTED',
        });
      }
    }

    if (input.authorId) {
      queryBuilder.andWhere('post.authorId = :authorId', {
        authorId: input.authorId,
      });
    }

    if (input.status) {
      queryBuilder.andWhere('post.status = :status', {
        status: input.status,
      });
    }

    if (input.tags && input.tags.length > 0) {
      const normalizedTags = input.tags.map((tag) => tag.toLowerCase().trim());
      queryBuilder.andWhere('LOWER(tag.name) IN (:...tagNames)', {
        tagNames: normalizedTags,
      });
    }

    queryBuilder.skip((input.page - 1) * input.pageSize).take(input.pageSize);

    const [rows, total] = await queryBuilder.getManyAndCount();

    return {
      posts: rows.map((post) => this.toDomain(post)),
      total,
      page: input.page,
      pageSize: input.pageSize,
    };
  }

  public async getPostById(id: string): Promise<PostEntity | undefined> {
    const post = await this.dataSource
      .getRepository(SQLitePostEntity)
      .findOne({ where: { id }, relations: ['author', 'tags'] });

    return post ? this.toDomain(post) : undefined;
  }

  public async getPostBySlug(slug: string): Promise<PostEntity | undefined> {
    const post = await this.dataSource
      .getRepository(SQLitePostEntity)
      .findOne({ where: { slug }, relations: ['author', 'tags'] });

    return post ? this.toDomain(post) : undefined;
  }

  public async getPostByIdOrSlug(
    idOrSlug: string,
  ): Promise<PostEntity | undefined> {
    const byId = await this.getPostById(idOrSlug);
    if (byId) {
      return byId;
    }

    return this.getPostBySlug(idOrSlug);
  }

  public async slugExists(
    slug: string,
    excludePostId?: string,
  ): Promise<boolean> {
    const queryBuilder = this.dataSource
      .getRepository(SQLitePostEntity)
      .createQueryBuilder('post')
      .where('post.slug = :slug', { slug });

    if (excludePostId) {
      queryBuilder.andWhere('post.id != :excludePostId', { excludePostId });
    }

    const count = await queryBuilder.getCount();

    return count > 0;
  }

  public async createPost(input: PostEntity): Promise<void> {
    await this.dataSource
      .getRepository(SQLitePostEntity)
      .save(input.toPersistence() as unknown as SQLitePostEntity);
  }

  public async updatePost(input: PostEntity): Promise<void> {
    await this.dataSource
      .getRepository(SQLitePostEntity)
      .save(input.toPersistence() as unknown as SQLitePostEntity);
  }

  public async addTagToPost(postId: string, tagId: string): Promise<boolean> {
    const postRepository = this.dataSource.getRepository(SQLitePostEntity);
    const tagRepository = this.dataSource.getRepository(SQLiteTagEntity);

    const post = await postRepository.findOne({
      where: { id: postId },
      relations: ['tags'],
    });
    if (!post) {
      return false;
    }

    const alreadyAttached = post.tags.some((tag) => tag.id === tagId);
    if (alreadyAttached) {
      return false;
    }

    const tag = await tagRepository.findOne({ where: { id: tagId } });
    if (!tag) {
      return false;
    }

    post.tags = [...post.tags, tag];
    await postRepository.save(post);

    return true;
  }

  public async removeTagFromPost(postId: string, tagId: string): Promise<boolean> {
    const postRepository = this.dataSource.getRepository(SQLitePostEntity);

    const post = await postRepository.findOne({
      where: { id: postId },
      relations: ['tags'],
    });
    if (!post) {
      return false;
    }

    const newTags = post.tags.filter((tag) => tag.id !== tagId);
    if (newTags.length === post.tags.length) {
      return false;
    }

    post.tags = newTags;
    await postRepository.save(post);

    return true;
  }

  public async deletePost(id: string): Promise<void> {
    await this.dataSource.getRepository(SQLitePostEntity).delete(id);
  }

  private toDomain(input: SQLitePostEntity): PostEntity {
    const post = PostEntity.reconstitute({
      id: input.id,
      title: input.title,
      slug: input.slug,
      content: input.content,
      status: input.status,
      authorId: input.authorId,
      publishedAt: input.publishedAt,
      createdAt: input.createdAt,
      updatedAt: input.updatedAt,
      tags: (input.tags ?? []).map((tag) => ({ id: tag.id, name: tag.name })),
      author: input.author
        ? {
            id: input.author.id,
            username: input.author.username,
          }
        : undefined,
    });

    return post;
  }
}
