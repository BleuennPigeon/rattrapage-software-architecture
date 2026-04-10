import {
  Column,
  CreateDateColumn,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SQLitePostEntity } from '../../../posts/infrastructure/entities/post.sqlite.entity';
import { SQLiteUserEntity } from '../../../users/infrastructure/entities/user.sqlite.entity';

@Entity('comments')
export class SQLiteCommentEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  postId: string;

  @ManyToOne(() => SQLitePostEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'postId' })
  post: SQLitePostEntity;

  @Column()
  authorId: string;

  @ManyToOne(() => SQLiteUserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: SQLiteUserEntity;

  @Column({ length: 1000 })
  content: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
