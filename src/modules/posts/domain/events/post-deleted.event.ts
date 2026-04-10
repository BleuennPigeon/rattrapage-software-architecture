export const PostDeletedEvent = 'post.deleted';

export type PostDeletedEventPayload = {
  postId: string;
  title: string;
  slug: string;
  authorId: string;
  actorId: string;
};
