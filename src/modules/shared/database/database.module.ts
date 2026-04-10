import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { SQLiteCommentEntity } from '../../comments/infrastructure/entities/comment.sqlite.entity';
import { SQLiteNotificationEntity } from '../../notifications/infrastructure/entities/notification.sqlite.entity';
import { SQLitePostEntity } from '../../posts/infrastructure/entities/post.sqlite.entity';
import { SQLiteTagEntity } from '../../tags/infrastructure/entities/tag.sqlite.entity';
import { SQLiteUserFollowEntity } from '../../users/infrastructure/entities/user-follow.sqlite.entity';
import { SQLiteUserEntity } from '../../users/infrastructure/entities/user.sqlite.entity';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'sqlite',
        database: configService.get<string>('DATABASE_URL'),
        entities: [
          SQLitePostEntity,
          SQLiteUserEntity,
          SQLiteTagEntity,
          SQLiteCommentEntity,
          SQLiteUserFollowEntity,
          SQLiteNotificationEntity,
        ],
        synchronize: true,
      }),
    }),
  ],
})
export class DatabaseModule {}
