import { NestFactory } from '@nestjs/core';
import { randomUUID } from 'crypto';
import { DataSource } from 'typeorm';
import { AppModule } from './app.module';
import { SQLiteCommentEntity } from './modules/comments/infrastructure/entities/comment.sqlite.entity';
import { SQLiteNotificationEntity } from './modules/notifications/infrastructure/entities/notification.sqlite.entity';
import { SQLitePostEntity } from './modules/posts/infrastructure/entities/post.sqlite.entity';
import { SQLiteTagEntity } from './modules/tags/infrastructure/entities/tag.sqlite.entity';
import { SQLiteUserFollowEntity } from './modules/users/infrastructure/entities/user-follow.sqlite.entity';
import { SQLiteUserEntity } from './modules/users/infrastructure/entities/user.sqlite.entity';

async function seed(): Promise<void> {
  const app = await NestFactory.createApplicationContext(AppModule);
  const dataSource = app.get(DataSource);

  await dataSource.synchronize(true);

  const userRepository = dataSource.getRepository(SQLiteUserEntity);
  const postRepository = dataSource.getRepository(SQLitePostEntity);
  const tagRepository = dataSource.getRepository(SQLiteTagEntity);
  const commentRepository = dataSource.getRepository(SQLiteCommentEntity);
  const followRepository = dataSource.getRepository(SQLiteUserFollowEntity);
  const notificationRepository = dataSource.getRepository(SQLiteNotificationEntity);

  const readerUser = userRepository.create({
    id: randomUUID(),
    username: 'reader_user',
    email: 'reader@example.com',
    role: 'READER',
    password: 'password123',
  });

  const writerUser = userRepository.create({
    id: randomUUID(),
    username: 'writer_user',
    email: 'writer@example.com',
    role: 'WRITER',
    password: 'password123',
  });

  const moderatorUser = userRepository.create({
    id: randomUUID(),
    username: 'moderator_user',
    email: 'moderator@example.com',
    role: 'MODERATOR',
    password: 'password123',
  });

  const adminUser = userRepository.create({
    id: randomUUID(),
    username: 'admin_user',
    email: 'admin@example.com',
    role: 'ADMIN',
    password: 'password123',
  });

  await userRepository.save([readerUser, writerUser, moderatorUser, adminUser]);

  const draftPost = postRepository.create({
    id: randomUUID(),
    title: 'My Draft Article',
    slug: 'my-draft-article',
    content: 'This is a draft...',
    status: 'DRAFT',
    authorId: writerUser.id,
    publishedAt: null,
  });

  const pendingPost = postRepository.create({
    id: randomUUID(),
    title: 'Article Pending Review',
    slug: 'article-pending-review',
    content: 'Waiting for approval...',
    status: 'PENDING_REVIEW',
    authorId: writerUser.id,
    publishedAt: null,
  });

  const acceptedPost = postRepository.create({
    id: randomUUID(),
    title: 'Published Article',
    slug: 'published-article',
    content: 'This is published...',
    status: 'ACCEPTED',
    authorId: writerUser.id,
    publishedAt: new Date(),
  });

  const rejectedPost = postRepository.create({
    id: randomUUID(),
    title: 'Rejected Article',
    slug: 'rejected-article',
    content: 'This was rejected...',
    status: 'REJECTED',
    authorId: writerUser.id,
    publishedAt: null,
  });

  await postRepository.save([draftPost, pendingPost, acceptedPost, rejectedPost]);

  const tags = await tagRepository.save([
    tagRepository.create({ name: 'typescript' }),
    tagRepository.create({ name: 'nodejs' }),
    tagRepository.create({ name: 'javascript' }),
    tagRepository.create({ name: 'nestjs' }),
    tagRepository.create({ name: 'architecture' }),
  ]);

  acceptedPost.tags = [tags[0], tags[1], tags[3]];
  draftPost.tags = [tags[2]];
  await postRepository.save([acceptedPost, draftPost]);

  await commentRepository.save([
    commentRepository.create({
      postId: acceptedPost.id,
      authorId: readerUser.id,
      content: 'Great article! Very informative.',
    }),
    commentRepository.create({
      postId: acceptedPost.id,
      authorId: moderatorUser.id,
      content: 'Nice work, thanks for sharing.',
    }),
  ]);

  await followRepository.save(
    followRepository.create({
      followerId: readerUser.id,
      followedId: writerUser.id,
    }),
  );

  await notificationRepository.save([
    notificationRepository.create({
      userId: writerUser.id,
      type: 'POST_APPROVED',
      title: 'Post Approved',
      message: `Your post '${acceptedPost.title}' has been approved`,
      link: `/posts/${acceptedPost.slug}`,
      metadata: { postId: acceptedPost.id },
      isRead: false,
    }),
    notificationRepository.create({
      userId: readerUser.id,
      type: 'NEW_POST_FROM_FOLLOWED',
      title: 'New Post from Followed Author',
      message: `${writerUser.username} published a new post: '${acceptedPost.title}'`,
      link: `/posts/${acceptedPost.slug}`,
      metadata: { postId: acceptedPost.id, authorId: writerUser.id },
      isRead: false,
    }),
  ]);

  await app.close();
  console.log('Seed completed successfully');
}

seed().catch((error) => {
  console.error('Seed failed', error);
  process.exit(1);
});
