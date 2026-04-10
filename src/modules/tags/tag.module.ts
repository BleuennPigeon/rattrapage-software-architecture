import { Module } from '@nestjs/common';
import { AuthModule } from '../shared/auth/auth.module';
import { CreateTagUseCase } from './application/use-cases/create-tag.use-case';
import { DeleteTagUseCase } from './application/use-cases/delete-tag.use-case';
import { ListTagsUseCase } from './application/use-cases/list-tags.use-case';
import { UpdateTagUseCase } from './application/use-cases/update-tag.use-case';
import { TagRepository } from './domain/repositories/tag.repository';
import { TagController } from './infrastructure/controllers/tag.controller';
import { SQLiteTagRepository } from './infrastructure/repositories/tag.sqlite.repository';

@Module({
  imports: [AuthModule],
  controllers: [TagController],
  providers: [
    {
      provide: TagRepository,
      useClass: SQLiteTagRepository,
    },
    CreateTagUseCase,
    ListTagsUseCase,
    UpdateTagUseCase,
    DeleteTagUseCase,
  ],
  exports: [TagRepository],
})
export class TagModule {}
