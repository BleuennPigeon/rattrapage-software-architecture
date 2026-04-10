import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsString, Length } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({ example: 'writer_user' })
  @IsString()
  @Length(3, 50)
  username: string;

  @ApiProperty({ example: 'writer@example.com' })
  @IsEmail()
  email: string;

  @ApiProperty({ enum: ['READER', 'WRITER', 'MODERATOR', 'ADMIN'] })
  @IsEnum(['READER', 'WRITER', 'MODERATOR', 'ADMIN'])
  role: 'READER' | 'WRITER' | 'MODERATOR' | 'ADMIN';

  @ApiProperty({ example: 'password123' })
  @IsString()
  @Length(8, 120)
  password: string;
}
