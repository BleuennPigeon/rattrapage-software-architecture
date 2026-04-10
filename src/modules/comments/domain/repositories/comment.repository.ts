export type CommentRecord = {
  id: string;
  postId: string;
  content: string;
  authorId: string;
  authorUsername: string;
  createdAt: string;
  updatedAt: string;
};

export type ListCommentsParams = {
  postId: string;
  page: number;
  pageSize: number;
  sortBy: 'createdAt' | 'updatedAt';
  order: 'asc' | 'desc';
};

export type PaginatedComments = {
  comments: CommentRecord[];
  total: number;
  page: number;
  pageSize: number;
};

export abstract class CommentRepository {
  public abstract createComment(
    postId: string,
    authorId: string,
    content: string,
  ): Promise<CommentRecord>;

  public abstract getCommentById(id: string): Promise<CommentRecord | undefined>;

  public abstract listComments(
    params: ListCommentsParams,
  ): Promise<PaginatedComments>;

  public abstract updateComment(id: string, content: string): Promise<CommentRecord>;

  public abstract deleteComment(id: string): Promise<void>;

  public abstract countByPostId(postId: string): Promise<number>;
}
