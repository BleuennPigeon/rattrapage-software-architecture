import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length } from 'class-validator';

export class UpdateCommentDto {
  @ApiProperty({ example: 'Updated comment content.' })
  @IsString()
  @Length(1, 1000)
  content: string;
}
