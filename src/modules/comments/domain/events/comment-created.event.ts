export const CommentCreatedEvent = 'comment.created';

export type CommentCreatedEventPayload = {
  commentId: string;
  postId: string;
  postSlug: string;
  postTitle: string;
  postAuthorId: string;
  commentAuthorId: string;
  commentAuthorUsername: string;
};
