import { Injectable, NotFoundException } from '@nestjs/common';
import { UserFollowRepository } from '../../domain/repositories/user-follow.repository';
import { UserRepository } from '../../domain/repositories/user.repository';

@Injectable()
export class ListFollowingUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userFollowRepository: UserFollowRepository,
  ) {}

  public async execute(userId: string, page = 1, pageSize = 20): Promise<{
    following: Array<Record<string, unknown>>;
    total: number;
    page: number;
    pageSize: number;
  }> {
    const user = await this.userRepository.getUserById(userId);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const result = await this.userFollowRepository.listFollowing(
      userId,
      page,
      pageSize,
    );

    return {
      following: result.users,
      total: result.total,
      page: result.page,
      pageSize: result.pageSize,
    };
  }
}
