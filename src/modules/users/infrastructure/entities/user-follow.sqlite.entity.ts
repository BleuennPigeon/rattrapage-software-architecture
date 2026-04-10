import {
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryColumn,
} from 'typeorm';
import { SQLiteUserEntity } from './user.sqlite.entity';

@Entity('user_follows')
export class SQLiteUserFollowEntity {
  @PrimaryColumn()
  followerId: string;

  @PrimaryColumn()
  followedId: string;

  @ManyToOne(() => SQLiteUserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'followerId' })
  follower: SQLiteUserEntity;

  @ManyToOne(() => SQLiteUserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'followedId' })
  followed: SQLiteUserEntity;

  @CreateDateColumn()
  followedAt: Date;
}
