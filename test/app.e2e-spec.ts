process.env.NODE_ENV = 'test';
process.env.DATABASE_URL = ':memory:';
process.env.PORT = '0';

import { INestApplication } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { DataSource } from 'typeorm';
import { AppModule } from './../src/app.module';
import { SQLiteUserEntity } from '../src/modules/users/infrastructure/entities/user.sqlite.entity';

describe('Medium-like API (e2e)', () => {
  let app: INestApplication<App>;
  let dataSource: DataSource;

  let readerToken: string;
  let writerToken: string;
  let moderatorToken: string;
  let adminToken: string;

  let writerId: string;
  let createdPostId: string;

  async function login(username: string, password: string): Promise<string> {
    const response = await request(app.getHttpServer()).post('/auth/login').send({
      username,
      password,
    });

    return response.body.access_token;
  }

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    dataSource = app.get(DataSource);
    await dataSource.synchronize(true);

    const userRepository = dataSource.getRepository(SQLiteUserEntity);

    const reader = userRepository.create({
      id: 'reader-1',
      username: 'reader_user',
      email: 'reader@example.com',
      role: 'READER',
      password: 'password123',
    });
    const writer = userRepository.create({
      id: 'writer-1',
      username: 'writer_user',
      email: 'writer@example.com',
      role: 'WRITER',
      password: 'password123',
    });
    const moderator = userRepository.create({
      id: 'moderator-1',
      username: 'moderator_user',
      email: 'moderator@example.com',
      role: 'MODERATOR',
      password: 'password123',
    });
    const admin = userRepository.create({
      id: 'admin-1',
      username: 'admin_user',
      email: 'admin@example.com',
      role: 'ADMIN',
      password: 'password123',
    });

    await userRepository.save([reader, writer, moderator, admin]);

    writerId = writer.id;

    readerToken = await login('reader_user', 'password123');
    writerToken = await login('writer_user', 'password123');
    moderatorToken = await login('moderator_user', 'password123');
    adminToken = await login('admin_user', 'password123');
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  it('POST /posts creates a post as writer with generated slug', async () => {
    const response = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${writerToken}`)
      .send({
        title: 'My First Post!',
        content: 'Content here...',
      })
      .expect(201);

    createdPostId = response.body.id as string;

    expect(response.body.slug).toBe('my-first-post');
    expect(response.body.status).toBe('DRAFT');
  });

  it('POST /posts/:id/submit-for-review submits a draft for moderation', async () => {
    return request(app.getHttpServer())
      .post(`/posts/${createdPostId}/submit-for-review`)
      .set('Authorization', `Bearer ${writerToken}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.status).toBe('PENDING_REVIEW');
      });
  });

  it('POST /posts/:id/approve approves a pending post as moderator', async () => {
    return request(app.getHttpServer())
      .post(`/posts/${createdPostId}/approve`)
      .set('Authorization', `Bearer ${moderatorToken}`)
      .expect(200)
      .expect((response) => {
        expect(response.body.status).toBe('ACCEPTED');
      });
  });

  it('GET /posts?tags=typescript filters posts after tag association', async () => {
    const tagResponse = await request(app.getHttpServer())
      .post('/tags')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: 'typescript' })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/posts/${createdPostId}/tags/${tagResponse.body.id as string}`)
      .set('Authorization', `Bearer ${writerToken}`)
      .expect(200);

    const filteredPostsResponse = await request(app.getHttpServer())
      .get('/posts?tags=typescript')
      .expect(200);

    const posts = filteredPostsResponse.body.posts as Array<{ id: string }>;
    expect(posts.some((post) => post.id === createdPostId)).toBe(true);
  });

  it('POST /users/:id/follow and GET /notifications deliver follower notifications', async () => {
    await request(app.getHttpServer())
      .post(`/users/${writerId}/follow`)
      .set('Authorization', `Bearer ${readerToken}`)
      .expect(200);

    const secondPost = await request(app.getHttpServer())
      .post('/posts')
      .set('Authorization', `Bearer ${writerToken}`)
      .send({
        title: 'Second Post For Followers',
        content: 'Content',
      })
      .expect(201);

    await request(app.getHttpServer())
      .post(`/posts/${secondPost.body.id as string}/submit-for-review`)
      .set('Authorization', `Bearer ${writerToken}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`/posts/${secondPost.body.id as string}/approve`)
      .set('Authorization', `Bearer ${moderatorToken}`)
      .expect(200);

    const notificationsResponse = await request(app.getHttpServer())
      .get('/notifications')
      .set('Authorization', `Bearer ${readerToken}`)
      .expect(200);

    const notifications = notificationsResponse.body.notifications as Array<{
      type: string;
    }>;
    expect(
      notifications.some((notification) => notification.type === 'NEW_POST_FROM_FOLLOWED'),
    ).toBe(true);
  });
});
