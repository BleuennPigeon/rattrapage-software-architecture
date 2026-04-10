import { Injectable } from '@nestjs/common';
import { PostEntity } from '../../domain/entities/post.entity';
import {
  ListPostsInput,
  PaginatedPosts,
  PostRepository,
} from '../../domain/repositories/post.repository';

@Injectable()
export class InMemoryPostRepository implements PostRepository {
  private posts: PostEntity[] = [];

  public async getPosts(input: ListPostsInput): Promise<PaginatedPosts> {
    const start = (input.page - 1) * input.pageSize;
    const end = start + input.pageSize;

    const posts = this.posts.slice(start, end);

    return {
      posts,
      total: this.posts.length,
      page: input.page,
      pageSize: input.pageSize,
    };
  }

  public async getPostById(id: string): Promise<PostEntity | undefined> {
    const post = this.posts.find((post) => post.id === id);

    return post;
  }

  public async getPostBySlug(slug: string): Promise<PostEntity | undefined> {
    return this.posts.find((post) => post.slug === slug);
  }

  public async getPostByIdOrSlug(
    idOrSlug: string,
  ): Promise<PostEntity | undefined> {
    return this.posts.find((post) => post.id === idOrSlug || post.slug === idOrSlug);
  }

  public async slugExists(
    slug: string,
    excludePostId?: string,
  ): Promise<boolean> {
    return this.posts.some(
      (post) => post.slug === slug && (!excludePostId || post.id !== excludePostId),
    );
  }

  public async createPost(input: PostEntity): Promise<void> {
    this.posts.push(input);
  }

  public async updatePost(input: PostEntity): Promise<void> {
    this.posts = this.posts.map((post) => {
      if (post.id !== input.id) {
        return post;
      }

      return input;
    });
  }

  public async addTagToPost(postId: string, tagId: string): Promise<boolean> {
    const post = await this.getPostById(postId);
    if (!post) {
      return false;
    }

    const hasTag = post.tags.some((tag) => tag.id === tagId);
    if (hasTag) {
      return false;
    }

    post.setTags([...post.tags, { id: tagId, name: tagId }]);
    return true;
  }

  public async removeTagFromPost(postId: string, tagId: string): Promise<boolean> {
    const post = await this.getPostById(postId);
    if (!post) {
      return false;
    }

    const nextTags = post.tags.filter((tag) => tag.id !== tagId);
    if (nextTags.length === post.tags.length) {
      return false;
    }

    post.setTags(nextTags);
    return true;
  }

  public async deletePost(id: string): Promise<void> {
    this.posts = this.posts.filter((post) => post.id !== id);
  }
}
