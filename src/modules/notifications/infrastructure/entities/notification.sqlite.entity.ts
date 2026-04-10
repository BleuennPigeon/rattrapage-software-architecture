import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { SQLiteUserEntity } from '../../../users/infrastructure/entities/user.sqlite.entity';

export type NotificationType =
  | 'POST_PENDING_REVIEW'
  | 'POST_APPROVED'
  | 'POST_REJECTED'
  | 'POST_DELETED'
  | 'NEW_COMMENT'
  | 'NEW_POST_FROM_FOLLOWED';

@Entity('notifications')
export class SQLiteNotificationEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  userId: string;

  @ManyToOne(() => SQLiteUserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'userId' })
  user: SQLiteUserEntity;

  @Column({ type: 'text' })
  type: NotificationType;

  @Column()
  title: string;

  @Column()
  message: string;

  @Column()
  link: string;

  @Column({ default: false })
  isRead: boolean;

  @Column({ type: 'simple-json', nullable: true })
  metadata: Record<string, unknown> | null;

  @CreateDateColumn()
  createdAt: Date;
}
