import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  CommentRecord,
  CommentRepository,
  ListCommentsParams,
  PaginatedComments,
} from '../../domain/repositories/comment.repository';
import { SQLiteCommentEntity } from '../entities/comment.sqlite.entity';

@Injectable()
export class SQLiteCommentRepository implements CommentRepository {
  constructor(private readonly dataSource: DataSource) {}

  public async createComment(
    postId: string,
    authorId: string,
    content: string,
  ): Promise<CommentRecord> {
    const repository = this.dataSource.getRepository(SQLiteCommentEntity);
    const comment = repository.create({ postId, authorId, content: content.trim() });
    await repository.save(comment);

    const created = await repository.findOneOrFail({
      where: { id: comment.id },
      relations: ['author'],
    });

    return this.toRecord(created);
  }

  public async getCommentById(id: string): Promise<CommentRecord | undefined> {
    const comment = await this.dataSource
      .getRepository(SQLiteCommentEntity)
      .findOne({ where: { id }, relations: ['author'] });

    return comment ? this.toRecord(comment) : undefined;
  }

  public async listComments(
    params: ListCommentsParams,
  ): Promise<PaginatedComments> {
    const [rows, total] = await this.dataSource
      .getRepository(SQLiteCommentEntity)
      .findAndCount({
        where: { postId: params.postId },
        relations: ['author'],
        order: {
          [params.sortBy]: params.order.toUpperCase() as 'ASC' | 'DESC',
        },
        skip: (params.page - 1) * params.pageSize,
        take: params.pageSize,
      });

    return {
      comments: rows.map((row) => this.toRecord(row)),
      total,
      page: params.page,
      pageSize: params.pageSize,
    };
  }

  public async updateComment(id: string, content: string): Promise<CommentRecord> {
    await this.dataSource
      .getRepository(SQLiteCommentEntity)
      .update(id, { content: content.trim() });

    const comment = await this.dataSource
      .getRepository(SQLiteCommentEntity)
      .findOneOrFail({ where: { id }, relations: ['author'] });

    return this.toRecord(comment);
  }

  public async deleteComment(id: string): Promise<void> {
    await this.dataSource.getRepository(SQLiteCommentEntity).delete(id);
  }

  public async countByPostId(postId: string): Promise<number> {
    return this.dataSource.getRepository(SQLiteCommentEntity).count({
      where: { postId },
    });
  }

  private toRecord(row: SQLiteCommentEntity): CommentRecord {
    return {
      id: row.id,
      postId: row.postId,
      content: row.content,
      authorId: row.authorId,
      authorUsername: row.author.username,
      createdAt: row.createdAt.toISOString(),
      updatedAt: row.updatedAt.toISOString(),
    };
  }
}
