import { UserRole } from '../../../users/domain/entities/user.entity';
import { PostEntity, PostStatus } from '../entities/post.entity';

export type ListPostsInput = {
  page: number;
  pageSize: number;
  tags?: string[];
  status?: PostStatus;
  authorId?: string;
  requesterId?: string;
  requesterRole?: UserRole;
};

export type PaginatedPosts = {
  posts: PostEntity[];
  total: number;
  page: number;
  pageSize: number;
};

export abstract class PostRepository {
  public abstract getPosts(input: ListPostsInput): Promise<PaginatedPosts>;

  public abstract getPostById(
    id: string,
  ): Promise<PostEntity | undefined>;

  public abstract getPostBySlug(slug: string): Promise<PostEntity | undefined>;

  public abstract getPostByIdOrSlug(
    idOrSlug: string,
  ): Promise<PostEntity | undefined>;

  public abstract slugExists(
    slug: string,
    excludePostId?: string,
  ): Promise<boolean>;

  public abstract createPost(input: PostEntity): Promise<void>;

  public abstract updatePost(input: PostEntity): Promise<void>;

  public abstract addTagToPost(postId: string, tagId: string): Promise<boolean>;

  public abstract removeTagFromPost(
    postId: string,
    tagId: string,
  ): Promise<boolean>;

  public abstract deletePost(id: string): Promise<void>;
}
