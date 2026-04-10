export const PostUpdatedEvent = 'post.updated';

export type PostUpdatedEventPayload = {
  postId: string;
  title: string;
  slug: string;
  authorId: string;
};
