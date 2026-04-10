import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { UserEntity } from '../../domain/entities/user.entity';
import { UserFollowRepository } from '../../domain/repositories/user-follow.repository';
import { UserRepository } from '../../domain/repositories/user.repository';

@Injectable()
export class FollowUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userFollowRepository: UserFollowRepository,
  ) {}

  public async execute(requester: UserEntity, followedId: string): Promise<{
    followerId: string;
    followedId: string;
    followedAt: string;
  }> {
    if (requester.id === followedId) {
      throw new BadRequestException('You cannot follow yourself');
    }

    const target = await this.userRepository.getUserById(followedId);
    if (!target) {
      throw new NotFoundException('Target user not found');
    }

    const created = await this.userFollowRepository.createFollow(
      requester.id,
      followedId,
    );

    if (!created) {
      return {
        followerId: requester.id,
        followedId,
        followedAt: new Date().toISOString(),
      };
    }

    return {
      followerId: created.followerId,
      followedId: created.followedId,
      followedAt: created.followedAt.toISOString(),
    };
  }
}
