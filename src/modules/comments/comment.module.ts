import { Module } from '@nestjs/common';
import { AuthModule } from '../shared/auth/auth.module';
import { PostModule } from '../posts/post.module';
import { CommentRepository } from './domain/repositories/comment.repository';
import { CommentController } from './infrastructure/controllers/comment.controller';
import { SQLiteCommentRepository } from './infrastructure/repositories/comment.sqlite.repository';
import { CountCommentsUseCase } from './application/use-cases/count-comments.use-case';
import { CreateCommentUseCase } from './application/use-cases/create-comment.use-case';
import { DeleteCommentUseCase } from './application/use-cases/delete-comment.use-case';
import { ListCommentsUseCase } from './application/use-cases/list-comments.use-case';
import { UpdateCommentUseCase } from './application/use-cases/update-comment.use-case';

@Module({
  imports: [AuthModule, PostModule],
  controllers: [CommentController],
  providers: [
    {
      provide: CommentRepository,
      useClass: SQLiteCommentRepository,
    },
    CreateCommentUseCase,
    ListCommentsUseCase,
    UpdateCommentUseCase,
    DeleteCommentUseCase,
    CountCommentsUseCase,
  ],
})
export class CommentModule {}
