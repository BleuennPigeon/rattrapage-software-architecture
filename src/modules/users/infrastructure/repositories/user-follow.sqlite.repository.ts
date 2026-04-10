import { Injectable } from '@nestjs/common';
import { DataSource } from 'typeorm';
import {
  FollowRelation,
  PaginatedFollowUsers,
  UserFollowRepository,
} from '../../domain/repositories/user-follow.repository';
import { SQLiteUserFollowEntity } from '../entities/user-follow.sqlite.entity';

@Injectable()
export class SQLiteUserFollowRepository implements UserFollowRepository {
  constructor(private readonly dataSource: DataSource) {}

  public async createFollow(
    followerId: string,
    followedId: string,
  ): Promise<FollowRelation | null> {
    const repository = this.dataSource.getRepository(SQLiteUserFollowEntity);
    const existing = await repository.findOne({
      where: { followerId, followedId },
    });

    if (existing) {
      return null;
    }

    const follow = repository.create({ followerId, followedId });
    await repository.save(follow);

    return {
      followerId: follow.followerId,
      followedId: follow.followedId,
      followedAt: follow.followedAt,
    };
  }

  public async removeFollow(
    followerId: string,
    followedId: string,
  ): Promise<boolean> {
    const result = await this.dataSource
      .getRepository(SQLiteUserFollowEntity)
      .delete({ followerId, followedId });

    return !!result.affected;
  }

  public async isFollowing(
    followerId: string,
    followedId: string,
  ): Promise<boolean> {
    const row = await this.dataSource
      .getRepository(SQLiteUserFollowEntity)
      .findOne({ where: { followerId, followedId } });

    return !!row;
  }

  public async listFollowers(
    userId: string,
    page: number,
    pageSize: number,
  ): Promise<PaginatedFollowUsers> {
    const queryBuilder = this.dataSource
      .getRepository(SQLiteUserFollowEntity)
      .createQueryBuilder('follow')
      .leftJoin('users', 'follower', 'follower.id = follow.followerId')
      .where('follow.followedId = :userId', { userId })
      .orderBy('follow.followedAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .select([
        'follower.id AS id',
        'follower.username AS username',
        'follow.followedAt AS followedAt',
      ]);

    const [rows, total] = await Promise.all([
      queryBuilder.getRawMany<{ id: string; username: string; followedAt: string }>(),
      this.dataSource
        .getRepository(SQLiteUserFollowEntity)
        .count({ where: { followedId: userId } }),
    ]);

    return {
      users: rows.map((row) => ({
        id: row.id,
        username: row.username,
        followedAt: new Date(row.followedAt).toISOString(),
      })),
      total,
      page,
      pageSize,
    };
  }

  public async listFollowing(
    userId: string,
    page: number,
    pageSize: number,
  ): Promise<PaginatedFollowUsers> {
    const queryBuilder = this.dataSource
      .getRepository(SQLiteUserFollowEntity)
      .createQueryBuilder('follow')
      .leftJoin('users', 'followed', 'followed.id = follow.followedId')
      .where('follow.followerId = :userId', { userId })
      .orderBy('follow.followedAt', 'DESC')
      .skip((page - 1) * pageSize)
      .take(pageSize)
      .select([
        'followed.id AS id',
        'followed.username AS username',
        'follow.followedAt AS followedAt',
      ]);

    const [rows, total] = await Promise.all([
      queryBuilder.getRawMany<{ id: string; username: string; followedAt: string }>(),
      this.dataSource
        .getRepository(SQLiteUserFollowEntity)
        .count({ where: { followerId: userId } }),
    ]);

    return {
      users: rows.map((row) => ({
        id: row.id,
        username: row.username,
        followedAt: new Date(row.followedAt).toISOString(),
      })),
      total,
      page,
      pageSize,
    };
  }

  public async getFollowerIdsOfUser(userId: string): Promise<string[]> {
    const rows = await this.dataSource
      .getRepository(SQLiteUserFollowEntity)
      .find({ where: { followedId: userId } });

    return rows.map((row) => row.followerId);
  }
}
