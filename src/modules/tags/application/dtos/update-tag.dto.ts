import { ApiProperty } from '@nestjs/swagger';
import { IsString, Length, Matches } from 'class-validator';

export class UpdateTagDto {
  @ApiProperty({ example: 'typescript-advanced' })
  @IsString()
  @Length(2, 50)
  @Matches(/^[a-z0-9-]+$/, {
    message:
      'name must contain only lowercase letters, numbers, and hyphens',
  })
  name: string;
}
