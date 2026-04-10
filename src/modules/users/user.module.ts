import { Module } from '@nestjs/common';
import { AuthModule } from '../shared/auth/auth.module';
import { LoggingModule } from '../shared/logging/logging.module';
import { CreateUserUseCase } from './application/use-cases/create-user.use-case';
import { DeleteUserUseCase } from './application/use-cases/delete-user.use-case';
import { FollowUserUseCase } from './application/use-cases/follow-user.use-case';
import { GetUserByIdUseCase } from './application/use-cases/get-user-by-id.use-case';
import { ListFollowersUseCase } from './application/use-cases/list-followers.use-case';
import { ListFollowingUseCase } from './application/use-cases/list-following.use-case';
import { ListUsersUseCase } from './application/use-cases/list-users.use-case';
import { UnfollowUserUseCase } from './application/use-cases/unfollow-user.use-case';
import { UpdateUserUseCase } from './application/use-cases/update-user.use-case';
import { UserFollowRepository } from './domain/repositories/user-follow.repository';
import { UserRepository } from './domain/repositories/user.repository';
import { UserController } from './infrastructure/controllers/user.controller';
import { SQLiteUserFollowRepository } from './infrastructure/repositories/user-follow.sqlite.repository';
import { SQLiteUserRepository } from './infrastructure/repositories/user.sqlite.repository';

@Module({
  imports: [LoggingModule, AuthModule],
  controllers: [UserController],
  providers: [
    {
      provide: UserRepository,
      useClass: SQLiteUserRepository,
    },
    {
      provide: UserFollowRepository,
      useClass: SQLiteUserFollowRepository,
    },
    CreateUserUseCase,
    UpdateUserUseCase,
    DeleteUserUseCase,
    ListUsersUseCase,
    GetUserByIdUseCase,
    FollowUserUseCase,
    UnfollowUserUseCase,
    ListFollowersUseCase,
    ListFollowingUseCase,
  ],
  exports: [UserRepository, UserFollowRepository],
})
export class UserModule {}
