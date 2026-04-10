import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { SQLiteTagEntity } from '../../../tags/infrastructure/entities/tag.sqlite.entity';
import { SQLiteUserEntity } from '../../../users/infrastructure/entities/user.sqlite.entity';
import type { PostStatus } from '../../domain/entities/post.entity';

@Entity('posts')
export class SQLitePostEntity {
  @PrimaryColumn()
  id: string;

  @Column()
  title: string;

  @Index({ unique: true })
  @Column({ length: 100 })
  slug: string;

  @Column()
  content: string;

  @Column({ type: 'text' })
  status: PostStatus;

  @Column()
  authorId: string;

  @ManyToOne(() => SQLiteUserEntity, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'authorId' })
  author: SQLiteUserEntity;

  @ManyToMany(() => SQLiteTagEntity)
  @JoinTable({
    name: 'post_tags',
    joinColumn: { name: 'postId', referencedColumnName: 'id' },
    inverseJoinColumn: { name: 'tagId', referencedColumnName: 'id' },
  })
  tags: SQLiteTagEntity[];

  @Column({ type: 'datetime', nullable: true })
  publishedAt: Date | null;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
