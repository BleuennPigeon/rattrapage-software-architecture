import { ConflictException, Injectable } from '@nestjs/common';
import { UserEntity } from '../../domain/entities/user.entity';
import { UserRepository } from '../../domain/repositories/user.repository';
import { CreateUserDto } from '../dtos/create-user.dto';

@Injectable()
export class CreateUserUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  public async execute(input: CreateUserDto): Promise<Record<string, unknown>> {
    const existingByUsername = await this.userRepository.getUserByUsername(
      input.username,
    );
    if (existingByUsername) {
      throw new ConflictException('Username already exists');
    }

    const existingByEmail = await this.userRepository.getUserByEmail(input.email);
    if (existingByEmail) {
      throw new ConflictException('Email already exists');
    }

    const user = UserEntity.create(
      input.username,
      input.email,
      input.role,
      input.password,
    );

    await this.userRepository.createUser(user);

    return user.toJSON();
  }
}
