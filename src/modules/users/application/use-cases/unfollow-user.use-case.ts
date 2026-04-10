import { Injectable, NotFoundException } from '@nestjs/common';
import { UserEntity } from '../../domain/entities/user.entity';
import { UserFollowRepository } from '../../domain/repositories/user-follow.repository';
import { UserRepository } from '../../domain/repositories/user.repository';

@Injectable()
export class UnfollowUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly userFollowRepository: UserFollowRepository,
  ) {}

  public async execute(requester: UserEntity, followedId: string): Promise<void> {
    const target = await this.userRepository.getUserById(followedId);
    if (!target) {
      throw new NotFoundException('Target user not found');
    }

    const removed = await this.userFollowRepository.removeFollow(
      requester.id,
      followedId,
    );
    if (!removed) {
      throw new NotFoundException('Follow relationship not found');
    }
  }
}
