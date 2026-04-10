import { randomUUID } from 'crypto';
import { PostContent } from '../value-objects/post-content.value-object';
import { PostSlug } from '../value-objects/post-slug.value-object';
import { PostTitle } from '../value-objects/post-title.value-object';

export type PostStatus =
  | 'DRAFT'
  | 'PENDING_REVIEW'
  | 'ACCEPTED'
  | 'REJECTED';

export type PostTagSnapshot = {
  id: string;
  name: string;
};

export type PostAuthorSnapshot = {
  id: string;
  username: string;
};

type PostReconstitutionInput = {
  id: string;
  title: string;
  slug: string;
  content: string;
  authorId: string;
  status: PostStatus;
  publishedAt?: Date | string | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
  tags?: PostTagSnapshot[];
  author?: PostAuthorSnapshot;
};

type CreatePostInput = {
  title: string;
  slug: string;
  content: string;
  authorId: string;
};

export class PostEntity {
  private _title: PostTitle;
  private _slug: PostSlug;
  private _content: PostContent;
  private _authorId: string;
  private _status: PostStatus;
  private _publishedAt: Date | null;
  private _createdAt: Date;
  private _updatedAt: Date;
  private _tags: PostTagSnapshot[];
  private _author: PostAuthorSnapshot | undefined;

  private constructor(
    readonly id: string,
    title: PostTitle,
    slug: PostSlug,
    content: PostContent,
    authorId: string,
    status: PostStatus,
    publishedAt: Date | null,
    createdAt: Date,
    updatedAt: Date,
    tags: PostTagSnapshot[] = [],
    author?: PostAuthorSnapshot,
  ) {
    this._title = title;
    this._slug = slug;
    this._content = content;
    this._authorId = authorId;
    this._status = status;
    this._publishedAt = publishedAt;
    this._createdAt = createdAt;
    this._updatedAt = updatedAt;
    this._tags = tags;
    this._author = author;
  }

  public get status() {
    return this._status;
  }

  public get authorId() {
    return this._authorId;
  }

  public get slug() {
    return this._slug.toString();
  }

  public get publishedAt(): Date | null {
    return this._publishedAt;
  }

  public get tags(): PostTagSnapshot[] {
    return this._tags;
  }

  public get title(): string {
    return this._title.toString();
  }

  public static reconstitute(input: PostReconstitutionInput) {
    return new PostEntity(
      input.id,
      new PostTitle(input.title),
      new PostSlug(input.slug),
      new PostContent(input.content),
      input.authorId,
      input.status,
      input.publishedAt ? new Date(input.publishedAt) : null,
      input.createdAt ? new Date(input.createdAt) : new Date(),
      input.updatedAt ? new Date(input.updatedAt) : new Date(),
      input.tags ?? [],
      input.author,
    );
  }

  public toPersistence(): Record<string, unknown> {
    return {
      id: this.id,
      title: this._title.toString(),
      slug: this._slug.toString(),
      content: this._content.toString(),
      status: this._status,
      authorId: this._authorId,
      publishedAt: this._publishedAt,
      createdAt: this._createdAt,
      updatedAt: this._updatedAt,
    };
  }

  public toJSON(): Record<string, unknown> {
    return {
      id: this.id,
      title: this._title.toString(),
      slug: this._slug.toString(),
      content: this._content.toString(),
      status: this._status,
      authorId: this._authorId,
      author: this._author,
      tags: this._tags,
      createdAt: this._createdAt.toISOString(),
      updatedAt: this._updatedAt.toISOString(),
      publishedAt: this._publishedAt?.toISOString() ?? null,
    };
  }

  public static create(input: CreatePostInput): PostEntity {
    const now = new Date();

    return new PostEntity(
      randomUUID(),
      new PostTitle(input.title),
      new PostSlug(input.slug),
      new PostContent(input.content),
      input.authorId,
      'DRAFT',
      null,
      now,
      now,
    );
  }

  public update(title?: string, content?: string) {
    if (title) {
      this._title = new PostTitle(title);
    }

    if (content) {
      this._content = new PostContent(content);
    }

    this.touch();
  }

  public updateSlug(slug: string): void {
    this._slug = new PostSlug(slug);
    this.touch();
  }

  public submitForReview(): void {
    if (this._status !== 'DRAFT') {
      throw new Error('Only DRAFT posts can be submitted for review');
    }

    this._status = 'PENDING_REVIEW';
    this.touch();
  }

  public approve(): void {
    if (this._status !== 'PENDING_REVIEW') {
      throw new Error('Only PENDING_REVIEW posts can be approved');
    }

    this._status = 'ACCEPTED';
    if (!this._publishedAt) {
      this._publishedAt = new Date();
    }

    this.touch();
  }

  public reject(): void {
    if (this._status !== 'PENDING_REVIEW') {
      throw new Error('Only PENDING_REVIEW posts can be rejected');
    }

    this._status = 'REJECTED';
    this.touch();
  }

  public setTags(tags: PostTagSnapshot[]): void {
    this._tags = tags;
  }

  public setAuthor(author?: PostAuthorSnapshot): void {
    this._author = author;
  }

  private touch(): void {
    this._updatedAt = new Date();
  }
}
