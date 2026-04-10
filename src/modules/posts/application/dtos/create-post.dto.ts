import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, Length, Matches } from 'class-validator';

export class CreatePostRequestDto {
  @ApiProperty({ example: 'My First Post!' })
  @IsString()
  @Length(3, 200)
  title: string;

  @ApiProperty({ example: 'Post content here...' })
  @IsString()
  @Length(1, 10000)
  content: string;

  @ApiPropertyOptional({ example: 'my-custom-slug' })
  @IsOptional()
  @IsString()
  @Length(3, 100)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'slug must contain only lowercase letters, numbers and hyphens',
  })
  slug?: string;
}

export class CreatePostDto extends CreatePostRequestDto {
  authorId: string;
}
