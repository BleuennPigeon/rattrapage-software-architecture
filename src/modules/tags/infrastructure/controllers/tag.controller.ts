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
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { Requester } from '../../../shared/auth/infrastructure/decorators/requester.decorator';
import { JwtAuthGuard } from '../../../shared/auth/infrastructure/guards/jwt-auth.guard';
import { UserEntity } from '../../../users/domain/entities/user.entity';
import { CreateTagDto } from '../../application/dtos/create-tag.dto';
import { UpdateTagDto } from '../../application/dtos/update-tag.dto';
import { CreateTagUseCase } from '../../application/use-cases/create-tag.use-case';
import { DeleteTagUseCase } from '../../application/use-cases/delete-tag.use-case';
import { ListTagsUseCase } from '../../application/use-cases/list-tags.use-case';
import { UpdateTagUseCase } from '../../application/use-cases/update-tag.use-case';

@ApiTags('tags')
@Controller('tags')
export class TagController {
  constructor(
    private readonly createTagUseCase: CreateTagUseCase,
    private readonly listTagsUseCase: ListTagsUseCase,
    private readonly updateTagUseCase: UpdateTagUseCase,
    private readonly deleteTagUseCase: DeleteTagUseCase,
  ) {}

  @Post()
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async createTag(
    @Body() input: CreateTagDto,
    @Requester() requester: UserEntity,
  ) {
    const tag = await this.createTagUseCase.execute(input.name, requester);
    return tag.toJSON();
  }

  @Get()
  public async listTags() {
    return this.listTagsUseCase.execute();
  }

  @Patch(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  public async updateTag(
    @Param('id') id: string,
    @Body() input: UpdateTagDto,
    @Requester() requester: UserEntity,
  ) {
    const tag = await this.updateTagUseCase.execute(id, input.name, requester);
    return tag.toJSON();
  }

  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.NO_CONTENT)
  public async deleteTag(
    @Param('id') id: string,
    @Requester() requester: UserEntity,
  ) {
    await this.deleteTagUseCase.execute(id, requester);
  }
}
