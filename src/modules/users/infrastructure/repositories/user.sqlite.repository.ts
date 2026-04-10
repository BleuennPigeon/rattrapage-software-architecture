import { Injectable } from '@nestjs/common';
import { In } from 'typeorm';
import { DataSource } from 'typeorm';
import { UserEntity, UserRole } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/repositories/user.repository';
import { SQLiteUserEntity } from '../entities/user.sqlite.entity';

@Injectable()
export class SQLiteUserRepository implements UserRepository {
  constructor(private readonly dataSource: DataSource) {}

  public async listUsers(): Promise<UserEntity[]> {
    const users = await this.dataSource.getRepository(SQLiteUserEntity).find();

    return users.map((user) => UserEntity.reconstitute({ ...user }));
  }

  public async listUsersByRole(role: UserRole): Promise<UserEntity[]> {
    const users = await this.dataSource
      .getRepository(SQLiteUserEntity)
      .find({ where: { role } });

    return users.map((user) => UserEntity.reconstitute({ ...user }));
  }

  public async getUsersByIds(ids: string[]): Promise<UserEntity[]> {
    if (!ids.length) {
      return [];
    }

    const users = await this.dataSource
      .getRepository(SQLiteUserEntity)
      .find({ where: { id: In(ids) } });

    return users.map((user) => UserEntity.reconstitute({ ...user }));
  }

  public async getUserById(id: string): Promise<UserEntity | undefined> {
    const user = await this.dataSource
      .getRepository(SQLiteUserEntity)
      .findOne({ where: { id } });

    return user ? UserEntity.reconstitute({ ...user }) : undefined;
  }

  public async getUserByUsername(
    username: string,
  ): Promise<UserEntity | undefined> {
    const user = await this.dataSource
      .getRepository(SQLiteUserEntity)
      .findOne({ where: { username } });

    return user ? UserEntity.reconstitute({ ...user }) : undefined;
  }

  public async getUserByEmail(email: string): Promise<UserEntity | undefined> {
    const user = await this.dataSource
      .getRepository(SQLiteUserEntity)
      .findOne({ where: { email } });

    return user ? UserEntity.reconstitute({ ...user }) : undefined;
  }

  public async createUser(input: UserEntity): Promise<void> {
    await this.dataSource
      .getRepository(SQLiteUserEntity)
      .save(input.toPersistence());
  }

  public async updateUser(input: UserEntity): Promise<void> {
    await this.dataSource
      .getRepository(SQLiteUserEntity)
      .update(input.id, input.toPersistence());
  }

  public async deleteUser(id: string): Promise<void> {
    await this.dataSource.getRepository(SQLiteUserEntity).delete(id);
  }
}
