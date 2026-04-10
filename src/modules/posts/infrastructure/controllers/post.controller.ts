import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Requester } from '../../../shared/auth/infrastructure/decorators/requester.decorator';
import { JwtAuthGuard } from '../../../shared/auth/infrastructure/guards/jwt-auth.guard';
import { OptionalJwtAuthGuard } from '../../../shared/auth/infrastructure/guards/optional-jwt-auth.guard';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import {
  CreatePostDto,
  CreatePostRequestDto,
} from '../../application/dtos/create-post.dto';
import { ListPostsQueryDto } from '../../application/dtos/list-posts.query.dto';
import { UpdatePostDto } from '../../application/dtos/update-post.dto';
import { UpdatePostSlugDto } from '../../application/dtos/update-post-slug.dto';
import { AddTagToPostUseCase } from '../../application/use-cases/add-tag-to-post.use-case';
import { CreatePostUseCase } from '../../application/use-cases/create-post.use-case';
import { DeletePostUseCase } from '../../application/use-cases/delete-post.use-case';
import { GetPostByIdUseCase } from '../../application/use-cases/get-post-by-id.use-case';
import { GetPostsUseCase } from '../../application/use-cases/get-posts.use-case';
import { ModeratePostUseCase } from '../../application/use-cases/moderate-post.use-case';
import { RemoveTagFromPostUseCase } from '../../application/use-cases/remove-tag-from-post.use-case';
import { SubmitPostForReviewUseCase } from '../../application/use-cases/submit-post-for-review.use-case';
import { UpdatePostUseCase } from '../../application/use-cases/update-post.use-case';
import { UpdatePostSlugUseCase } from '../../application/use-cases/update-post-slug.use-case';

@ApiTags('posts')
@Controller('posts')
export class PostController {
  constructor(
    private readonly createPostUseCase: CreatePostUseCase,
    private readonly updatePostUseCase: UpdatePostUseCase,
    private readonly deletePostUseCase: DeletePostUseCase,
    private readonly getPostsUseCase: GetPostsUseCase,
    private readonly getPostByIdUseCase: GetPostByIdUseCase,
    private readonly submitPostForReviewUseCase: SubmitPostForReviewUseCase,
    private readonly moderatePostUseCase: ModeratePostUseCase,
    private readonly updatePostSlugUseCase: UpdatePostSlugUseCase,
    private readonly addTagToPostUseCase: AddTagToPostUseCase,
    private readonly removeTagFromPostUseCase: RemoveTagFromPostUseCase,
  ) {}

  @Get()
  @UseGuards(OptionalJwtAuthGuard)
  public async getPosts(
    @Query() query: ListPostsQueryDto,
    @Requester() user?: UserEntity,
  ) {
    return this.getPostsUseCase.execute(query, user);
  }

  @Get(':slugOrId')
  @UseGuards(OptionalJwtAuthGuard)
  public async getPostById(
    @Requester() user: UserEntity | undefined,
    @Param('slugOrId') slugOrId: string,
  ) {
    const post = await this.getPostByIdUseCase.execute(slugOrId, user);

    return post.toJSON();
  }

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async createPost(
    @Requester() user: UserEntity,
    @Body() input: CreatePostRequestDto,
  ) {
    const payload: CreatePostDto = {
      ...input,
      authorId: user.id,
    };

    return this.createPostUseCase.execute(payload, user);
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async updatePost(
    @Param('id') id: string,
    @Body() input: UpdatePostDto,
    @Requester() user: UserEntity,
  ) {
    return this.updatePostUseCase.execute(id, input, user);
  }

  @Patch(':id/slug')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async updatePostSlug(
    @Param('id') id: string,
    @Body() input: UpdatePostSlugDto,
    @Requester() user: UserEntity,
  ) {
    return this.updatePostSlugUseCase.execute(id, input.slug, user);
  }

  @Post(':id/submit-for-review')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  public async submitForReview(
    @Param('id') id: string,
    @Requester() user: UserEntity,
  ) {
    return this.submitPostForReviewUseCase.execute(id, user);
  }

  @Post(':id/approve')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  public async approvePost(
    @Param('id') id: string,
    @Requester() user: UserEntity,
  ) {
    return this.moderatePostUseCase.execute(id, 'approve', user);
  }

  @Post(':id/reject')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  public async rejectPost(
    @Param('id') id: string,
    @Requester() user: UserEntity,
  ) {
    return this.moderatePostUseCase.execute(id, 'reject', user);
  }

  @Post(':postId/tags/:tagId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  public async addTagToPost(
    @Param('postId') postId: string,
    @Param('tagId') tagId: string,
    @Requester() user: UserEntity,
  ) {
    return this.addTagToPostUseCase.execute(postId, tagId, user);
  }

  @Delete(':postId/tags/:tagId')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  public async removeTagFromPost(
    @Param('postId') postId: string,
    @Param('tagId') tagId: string,
    @Requester() user: UserEntity,
  ) {
    await this.removeTagFromPostUseCase.execute(postId, tagId, user);
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  public async deletePost(
    @Param('id') id: string,
    @Requester() user: UserEntity,
  ) {
    await this.deletePostUseCase.execute(id, user);
  }
}
