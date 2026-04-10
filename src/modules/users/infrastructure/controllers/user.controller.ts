import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Requester } from '../../../shared/auth/infrastructure/decorators/requester.decorator';
import { JwtAuthGuard } from '../../../shared/auth/infrastructure/guards/jwt-auth.guard';
import { UserEntity } from '../../domain/entities/user.entity';
import { CreateUserDto } from '../../application/dtos/create-user.dto';
import { FollowListQueryDto } from '../../application/dtos/follow-list-query.dto';
import { UpdateUserDto } from '../../application/dtos/update-user.dto';
import { CreateUserUseCase } from '../../application/use-cases/create-user.use-case';
import { DeleteUserUseCase } from '../../application/use-cases/delete-user.use-case';
import { FollowUserUseCase } from '../../application/use-cases/follow-user.use-case';
import { GetUserByIdUseCase } from '../../application/use-cases/get-user-by-id.use-case';
import { ListFollowersUseCase } from '../../application/use-cases/list-followers.use-case';
import { ListFollowingUseCase } from '../../application/use-cases/list-following.use-case';
import { ListUsersUseCase } from '../../application/use-cases/list-users.use-case';
import { UnfollowUserUseCase } from '../../application/use-cases/unfollow-user.use-case';
import { UpdateUserUseCase } from '../../application/use-cases/update-user.use-case';

@ApiTags('users')
@Controller('users')
export class UserController {
  constructor(
    private readonly createUserUseCase: CreateUserUseCase,
    private readonly updateUserUseCase: UpdateUserUseCase,
    private readonly deleteUserUseCase: DeleteUserUseCase,
    private readonly listUsersUseCase: ListUsersUseCase,
    private readonly getUserByIdUseCase: GetUserByIdUseCase,
    private readonly followUserUseCase: FollowUserUseCase,
    private readonly unfollowUserUseCase: UnfollowUserUseCase,
    private readonly listFollowersUseCase: ListFollowersUseCase,
    private readonly listFollowingUseCase: ListFollowingUseCase,
  ) {}

  @Get()
  public async listUsers() {
    const users = await this.listUsersUseCase.execute();
    return users.map((u) => u.toJSON());
  }

  @Get(':id')
  public async getUserById(@Param('id') id: string) {
    const user = await this.getUserByIdUseCase.execute(id);
    return user?.toJSON();
  }

  @Post()
  public async createUser(@Body() input: CreateUserDto) {
    return this.createUserUseCase.execute(input);
  }

  @Patch(':id')
  public async updateUser(
    @Param('id') id: string,
    @Body() input: UpdateUserDto,
  ) {
    return this.updateUserUseCase.execute(id, input);
  }

  @Delete(':id')
  public async deleteUser(@Param('id') id: string) {
    return this.deleteUserUseCase.execute(id);
  }

  @Post(':userId/follow')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  public async followUser(
    @Param('userId') userId: string,
    @Requester() requester: UserEntity,
  ) {
    return this.followUserUseCase.execute(requester, userId);
  }

  @Delete(':userId/follow')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  public async unfollowUser(
    @Param('userId') userId: string,
    @Requester() requester: UserEntity,
  ) {
    await this.unfollowUserUseCase.execute(requester, userId);
  }

  @Get(':userId/followers')
  public async getFollowers(
    @Param('userId') userId: string,
    @Query() query: FollowListQueryDto,
  ) {
    return this.listFollowersUseCase.execute(
      userId,
      query.page ?? 1,
      query.pageSize ?? 20,
    );
  }

  @Get(':userId/following')
  public async getFollowing(
    @Param('userId') userId: string,
    @Query() query: FollowListQueryDto,
  ) {
    return this.listFollowingUseCase.execute(
      userId,
      query.page ?? 1,
      query.pageSize ?? 20,
    );
  }
}
