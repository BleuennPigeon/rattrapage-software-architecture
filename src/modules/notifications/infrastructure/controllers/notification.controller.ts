import {
  Controller,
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
import { ListNotificationsQueryDto } from '../../application/dtos/list-notifications.query.dto';
import { GetMyNotificationsUseCase } from '../../application/use-cases/get-my-notifications.use-case';
import { MarkAllNotificationsReadUseCase } from '../../application/use-cases/mark-all-notifications-read.use-case';
import { MarkNotificationReadUseCase } from '../../application/use-cases/mark-notification-read.use-case';

@ApiTags('notifications')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('notifications')
export class NotificationController {
  constructor(
    private readonly getMyNotificationsUseCase: GetMyNotificationsUseCase,
    private readonly markNotificationReadUseCase: MarkNotificationReadUseCase,
    private readonly markAllNotificationsReadUseCase: MarkAllNotificationsReadUseCase,
  ) {}

  @Get()
  public async getMyNotifications(
    @Requester() requester: UserEntity,
    @Query() query: ListNotificationsQueryDto,
  ) {
    return this.getMyNotificationsUseCase.execute(requester, query);
  }

  @Patch(':id/read')
  public async markAsRead(
    @Param('id') id: string,
    @Requester() requester: UserEntity,
  ) {
    return this.markNotificationReadUseCase.execute(id, requester);
  }

  @Post('mark-all-read')
  @HttpCode(HttpStatus.OK)
  public async markAllAsRead(@Requester() requester: UserEntity) {
    return this.markAllNotificationsReadUseCase.execute(requester);
  }
}
