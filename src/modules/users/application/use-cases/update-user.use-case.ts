import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { LoggingService } from '../../../shared/logging/domain/services/logging.service';
import { UserRepository } from '../../domain/repositories/user.repository';
import { UpdateUserDto } from '../dtos/update-user.dto';

@Injectable()
export class UpdateUserUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly loggingService: LoggingService,
  ) {}

  public async execute(
    id: string,
    input: UpdateUserDto,
  ): Promise<Record<string, unknown>> {
    this.loggingService.log('UpdateUserUseCase.execute');
    const user = await this.userRepository.getUserById(id);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (input.username && input.username !== user.username) {
      const existing = await this.userRepository.getUserByUsername(input.username);
      if (existing) {
        throw new ConflictException('Username already exists');
      }
    }

    if (input.email && input.email !== user.email) {
      const existing = await this.userRepository.getUserByEmail(input.email);
      if (existing) {
        throw new ConflictException('Email already exists');
      }
    }

    user.update(input.username, input.role, input.email);
    await this.userRepository.updateUser(user);

    return user.toJSON();
  }
}
