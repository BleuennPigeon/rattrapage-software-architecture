import { Injectable, NotFoundException } from '@nestjs/common';
import { UserFollowRepository } from '../../domain/repositories/user-follow.repository';
import { UserRepository } from '../../domain/repositories/user.repository';

@Injectable()
export class ListFollowersUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userFollowRepository: UserFollowRepository,
  ) {}

  public async execute(userId: string, page = 1, pageSize = 20): Promise<{
    followers: Array<Record<string, unknown>>;
    total: number;
    page: number;
    pageSize: number;
  }> {
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const result = await this.userFollowRepository.listFollowers(
      userId,
      page,
      pageSize,
    );

    return {
      followers: result.users,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }
}
