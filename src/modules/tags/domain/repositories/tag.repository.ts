import { TagEntity } from '../entities/tag.entity';

export type TagWithPostCount = {
  tag: TagEntity;
  postCount: number;
};

export abstract class TagRepository {
  public abstract createTag(name: string): Promise<TagEntity>;
  public abstract listTags(): Promise<TagWithPostCount[]>;
  public abstract getTagById(id: string): Promise<TagEntity | undefined>;
  public abstract getTagByName(name: string): Promise<TagEntity | undefined>;
  public abstract updateTag(id: string, name: string): Promise<TagEntity>;
  public abstract deleteTag(id: string): Promise<void>;
}
