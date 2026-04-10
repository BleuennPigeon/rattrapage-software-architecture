import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsEnum, IsOptional, IsString, Length } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'reader_user_2' })
  @IsOptional()
  @IsString()
  @Length(3, 50)
  username?: string;

  @ApiPropertyOptional({ example: 'reader2@example.com' })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ enum: ['READER', 'WRITER', 'MODERATOR', 'ADMIN'] })
  @IsOptional()
  @IsEnum(['READER', 'WRITER', 'MODERATOR', 'ADMIN'])
  role?: 'READER' | 'WRITER' | 'MODERATOR' | 'ADMIN';
}
