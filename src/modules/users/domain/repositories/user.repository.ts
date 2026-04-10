import { UserEntity, UserRole } from '../entities/user.entity';

export abstract class UserRepository {
  public abstract listUsers(): Promise<UserEntity[]>;
  public abstract listUsersByRole(role: UserRole): Promise<UserEntity[]>;
  public abstract getUsersByIds(ids: string[]): Promise<UserEntity[]>;
  public abstract getUserById(id: string): Promise<UserEntity | undefined>;
  public abstract getUserByUsername(
    username: string,
  ): Promise<UserEntity | undefined>;
  public abstract getUserByEmail(email: string): Promise<UserEntity | undefined>;
  public abstract createUser(input: UserEntity): Promise<void>;
  public abstract updateUser(input: UserEntity): Promise<void>;
  public abstract deleteUser(id: string): Promise<void>;
}
