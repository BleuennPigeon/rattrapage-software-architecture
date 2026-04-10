import { PostEntity } from '../../../posts/domain/entities/post.entity';
import { UserRole } from '../entities/user.entity';

export class PostPermissions {
  constructor(
    private readonly userId: string,
    private readonly role: UserRole,
  ) {}

  public canCreate(): boolean {
    return this.role === 'WRITER' || this.role === 'ADMIN';
  }

  public canUpdateContent(post: PostEntity): boolean {
    if (this.role === 'ADMIN') {
      return true;
    }

    return post.status === 'DRAFT' && post.authorId === this.userId;
  }

  public canReadPost(post: PostEntity): boolean {
    if (post.authorId === this.userId) return true;
    if (this.role === 'ADMIN' || this.role === 'MODERATOR') return true;

    return post.status === 'ACCEPTED';
  }

  public canDeletePost(post: PostEntity): boolean {
    return post.authorId === this.userId || this.role === 'ADMIN';
  }

  public canSubmitForReview(post: PostEntity): boolean {
    return post.authorId === this.userId && post.status === 'DRAFT';
  }

  public canModerate(): boolean {
    return this.role === 'MODERATOR' || this.role === 'ADMIN';
  }

  public canUpdateSlug(post: PostEntity): boolean {
    return post.authorId === this.userId || this.role === 'ADMIN';
  }
}
