import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ListPostsQueryDto {
  @ApiPropertyOptional({
    description: 'Comma separated tag names',
    example: 'typescript,nodejs',
  })
  @IsOptional()
  @IsString()
  tags?: string;

  @ApiPropertyOptional({ enum: ['DRAFT', 'PENDING_REVIEW', 'ACCEPTED', 'REJECTED'] })
  @IsOptional()
  @IsIn(['DRAFT', 'PENDING_REVIEW', 'ACCEPTED', 'REJECTED'])
  status?: 'DRAFT' | 'PENDING_REVIEW' | 'ACCEPTED' | 'REJECTED';

  @ApiPropertyOptional({ description: 'Filter by author id' })
  @IsOptional()
  @IsString()
  authorId?: string;

  @ApiPropertyOptional({ default: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20, maximum: 100 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize?: number;
}
