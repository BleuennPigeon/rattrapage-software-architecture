import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'writer_user' })
  @IsString()
  username: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  @Length(8, 120)
  password: string;
}
