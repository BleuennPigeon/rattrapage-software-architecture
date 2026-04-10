import { randomUUID } from 'crypto';
import { Permissions } from '../permissions/permissions';
import { UserUsername } from '../value-objects/user-username.value-object';

export type UserRole = 'READER' | 'WRITER' | 'MODERATOR' | 'ADMIN';

type UserReconstitutionInput = {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  password: string;
};

export class UserEntity {
  private _username: UserUsername;
  private _email: string;
  private _role: UserRole;
  private _password: string;
  public readonly permissions: Permissions;

  private constructor(
    readonly id: string,
    username: UserUsername,
    email: string,
    role: UserRole,
    password: string,
  ) {
    this._username = username;
    this._email = email;
    this._role = role;
    this._password = password;

    this.permissions = new Permissions(this.id, role);
  }

  public get username(): string {
    return this._username.toString();
  }

  public get email(): string {
    return this._email;
  }

  public get role(): UserRole {
    return this._role;
  }

  public static create(
    username: string,
    email: string,
    role: UserRole,
    password: string,
  ): UserEntity {
    return new UserEntity(
      randomUUID(),
      new UserUsername(username),
      UserEntity.normalizeEmail(email),
      role,
      password,
    );
  }

  public toJSON() {
    return {
      id: this.id,
      role: this._role,
      email: this._email,
      username: this._username.toString(),
    };
  }

  public toPersistence() {
    return {
      ...this.toJSON(),
      password: this._password,
    };
  }

  public update(username?: string, role?: UserRole, email?: string): void {
    if (username) {
      this._username = new UserUsername(username);
    }
    if (role) {
      this._role = role;
    }
    if (email) {
      this._email = UserEntity.normalizeEmail(email);
    }
  }

  public static reconstitute(input: UserReconstitutionInput): UserEntity {
    return new UserEntity(
      input.id,
      new UserUsername(input.username),
      UserEntity.normalizeEmail(input.email),
      input.role,
      input.password,
    );
  }

  public checkPassword(password: string): boolean {
    return this._password === password;
  }

  public isAdmin(): boolean {
    return this._role === 'ADMIN';
  }

  public isModerator(): boolean {
    return this._role === 'MODERATOR';
  }

  public canModeratePosts(): boolean {
    return this._role === 'MODERATOR' || this._role === 'ADMIN';
  }

  private static normalizeEmail(email: string): string {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes('@')) {
      throw new Error('Email is invalid');
    }

    return normalized;
  }
}
