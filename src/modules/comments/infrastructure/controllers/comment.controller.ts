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
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { CreateCommentDto } from '../../application/dtos/create-comment.dto';
import { ListCommentsQueryDto } from '../../application/dtos/list-comments.query.dto';
import { UpdateCommentDto } from '../../application/dtos/update-comment.dto';
import { CountCommentsUseCase } from '../../application/use-cases/count-comments.use-case';
import { CreateCommentUseCase } from '../../application/use-cases/create-comment.use-case';
import { DeleteCommentUseCase } from '../../application/use-cases/delete-comment.use-case';
import { ListCommentsUseCase } from '../../application/use-cases/list-comments.use-case';
import { UpdateCommentUseCase } from '../../application/use-cases/update-comment.use-case';

@ApiTags('comments')
@Controller()
export class CommentController {
  constructor(
    private readonly createCommentUseCase: CreateCommentUseCase,
    private readonly listCommentsUseCase: ListCommentsUseCase,
    private readonly updateCommentUseCase: UpdateCommentUseCase,
    private readonly deleteCommentUseCase: DeleteCommentUseCase,
    private readonly countCommentsUseCase: CountCommentsUseCase,
  ) {}

  @Post('posts/:postId/comments')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async createComment(
    @Param('postId') postId: string,
    @Body() input: CreateCommentDto,
    @Requester() requester: UserEntity,
  ) {
    return this.createCommentUseCase.execute(postId, input.content, requester);
  }

  @Get('posts/:postId/comments')
  public async listComments(
    @Param('postId') postId: string,
    @Query() query: ListCommentsQueryDto,
  ) {
    return this.listCommentsUseCase.execute(postId, query);
  }

  @Get('posts/:postId/comments/count')
  public async countComments(@Param('postId') postId: string) {
    return this.countCommentsUseCase.execute(postId);
  }

  @Patch('comments/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async updateComment(
    @Param('id') id: string,
    @Body() input: UpdateCommentDto,
    @Requester() requester: UserEntity,
  ) {
    return this.updateCommentUseCase.execute(id, input.content, requester);
  }

  @Delete('comments/:id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  public async deleteComment(
    @Param('id') id: string,
    @Requester() requester: UserEntity,
  ) {
    await this.deleteCommentUseCase.execute(id, requester);
  }
}
