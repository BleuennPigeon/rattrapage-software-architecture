import { PostStatus } from '../entities/post.entity';

export const PostStatusChangedEvent = 'post.status.changed';

export type PostStatusChangedEventPayload = {
  postId: string;
  title: string;
  slug: string;
  authorId: string;
  actorId: string;
  previousStatus: PostStatus;
  currentStatus: PostStatus;
};
