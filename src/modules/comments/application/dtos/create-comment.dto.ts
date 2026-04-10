import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class CreateCommentDto {
  @ApiProperty({ example: 'Great article! Very informative.' })
  @IsString()
  @Length(1, 1000)
  content: string;
}
